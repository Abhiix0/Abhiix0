import { execFile } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const endpoint = 'https://api.github.com/graphql';
const temporary = new Set([408, 500, 502, 503, 504]);

export async function githubToken(env = process.env) {
  const provided = env.GITHUB_TOKEN?.trim() || env.GH_TOKEN?.trim();
  if (provided) return provided;

  try {
    const { stdout } = await run('gh', ['auth', 'token', '--hostname', 'github.com'], {
      env, encoding: 'utf8', windowsHide: true, timeout: 8_000, maxBuffer: 16_384,
    });
    if (stdout.trim()) return stdout.trim();
  } catch {
    // The CLI may be missing or unauthenticated. Never forward its captured output.
  }

  throw new Error('GitHub authentication unavailable. Set GITHUB_TOKEN or GH_TOKEN in this process, or sign in with GitHub CLI for github.com.');
}

function numericHeader(headers, name) {
  const value = headers.get(name);
  return value !== null && /^\d+$/.test(value) ? Number(value) : null;
}

function rateWait(headers, now) {
  const seconds = numericHeader(headers, 'retry-after');
  const retryDate = Date.parse(headers.get('retry-after') ?? '');
  const retryAfter = seconds !== null ? seconds * 1_000 : Math.max(0, retryDate - now) || 0;
  if (headers.get('x-ratelimit-remaining') === '0') {
    const reset = numericHeader(headers, 'x-ratelimit-reset');
    return Math.max(1_000, retryAfter, reset === null ? 60_000 : reset * 1_000 - now + 250);
  }
  return retryAfter || 60_000;
}

function graphErrors(payload) {
  return Array.isArray(payload?.errors) ? payload.errors : [];
}

function looksRateLimited(response, payload, errors) {
  return response.status === 429 ||
    ((response.status === 403 || errors.length > 0) &&
      (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after'))) ||
    /rate limit|abuse detection/i.test(payload?.message ?? '') ||
    errors.some((error) => /rate.limit|abuse/i.test(error?.type ?? error?.extensions?.code ?? '') ||
      /rate limit|abuse detection/i.test(error?.message ?? ''));
}

function authError(status) {
  return new Error(`GitHub authentication or access denied (HTTP ${status}). Verify the token and its public profile and repository read access.`);
}

export function createGithubClient({
  token, fetchImpl = fetch, timeoutMs = 15_000, attempts = 3,
  wait = sleep, clock = Date.now, retryBudgetMs = 30_000,
}) {
  if (typeof token !== 'string' || !token.trim() || /\s/.test(token.trim())) {
    throw new TypeError('A valid GitHub token is required.');
  }

  return async function request(query, variables) {
    let remainingWait = retryBudgetMs;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      const signal = AbortSignal.timeout(timeoutMs);
      let response;
      let payload;
      let delay = 350 * 2 ** (attempt - 1);
      let failure;
      try {
        response = await fetchImpl(endpoint, {
          method: 'POST', redirect: 'error', signal,
          headers: { authorization: 'Bearer ' + token.trim(), accept: 'application/json', 'content-type': 'application/json' },
          body: JSON.stringify({ query, variables }),
        });
        if (!temporary.has(response.status) && response.status !== 401) {
          try {
            payload = await response.json();
          } catch (error) {
            if (!(error instanceof SyntaxError)) throw error;
          }
        } else {
          await response.body?.cancel();
        }
      } catch {
        const message = response ? 'GitHub GraphQL response could not be read.' : 'GitHub GraphQL network request failed.';
        failure = new Error(signal.aborted ? 'GitHub GraphQL request timed out.' : message);
      }

      if (!failure) {
        const errors = graphErrors(payload);
        if (looksRateLimited(response, payload, errors)) {
          delay = Math.max(delay, rateWait(response.headers, clock()));
          failure = new Error(`GitHub GraphQL rate limit reached. Retry in at least ${Math.ceil(delay / 1_000)} seconds.`);
        } else if (temporary.has(response.status)) {
          failure = new Error(`GitHub GraphQL temporarily unavailable (HTTP ${response.status}).`);
          if (response.headers.has('retry-after')) delay = Math.max(delay, rateWait(response.headers, clock()));
        } else if (response.status === 401 || response.status === 403) {
          throw authError(response.status);
        } else if (!response.ok) {
          throw new Error(`GitHub GraphQL request failed (HTTP ${response.status}).`);
        } else if (errors.length) {
          if (errors.some((error) => /FORBIDDEN|UNAUTHORIZED|INSUFFICIENT_SCOPES/.test(error?.type ?? error?.extensions?.code ?? ''))) {
            throw new Error('GitHub GraphQL access denied. Verify the token permissions for the requested public data.');
          }
          throw new Error('GitHub returned GraphQL errors. The response was discarded.');
        } else if (payload?.data && typeof payload.data === 'object' && !Array.isArray(payload.data) &&
          (payload.errors === undefined || Array.isArray(payload.errors))) {
          return payload.data;
        } else {
          throw new Error('GitHub returned an invalid GraphQL response.');
        }
      }

      if (attempt === attempts || delay > remainingWait) throw failure;
      remainingWait -= delay;
      await wait(delay);
    }
    throw new Error('GitHub retry configuration did not allow a request.');
  };
}
