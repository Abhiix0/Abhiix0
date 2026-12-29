import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative } from 'node:path';
import { test } from 'node:test';
import { loadProfile, loadSnapshot } from '../src/config.mjs';
import { createGithubClient, githubToken } from '../src/github-client.mjs';
import { collectGithubSnapshot } from '../src/github-data.mjs';
import { buildSnapshot, emptySnapshot, reportingPeriod, validateSnapshot } from '../src/github-snapshot.mjs';
import { generatedFiles, productionDataToken, productionManifest, refreshProfile, runProfileCommand } from '../src/profile-pipeline.mjs';
import { recoverPublication, withPublication } from '../src/profile-publication.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import { calculateBounty, roundedLanguageShares } from '../src/snapshot-view.mjs';

const testSecret = 'synthetic-auth-value-for-error-tests';
const username = 'Abhiix0';
const now = () => new Date('2025-01-06T12:34:56.789Z');
const inputs = Promise.all([loadProfile(), loadArtwork()]);
const apiResponse = (body, status = 200, headers = {}) => Response.json(body, { status, headers });

function calendarFixture(countAt = (index) => index <= 2 || index === 364 ? 5 : 0) {
  const period = reportingPeriod(now());
  const start = Date.parse(period.startDate + 'T00:00:00Z');
  return Array.from({ length: 365 }, (_, index) => ({
    date: new Date(start + index * 86_400_000).toISOString().slice(0, 10),
    contributionCount: countAt(index),
  }));
}

test('a closed UTC refresh preserves the actual timestamp and skips identical publications', async (t) => {
  const root = await workspace(t);
  const [profile, artwork] = await inputs;
  const days = calendarFixture().map(day => ({
    ...day, date: new Date(Date.parse(day.date) - 86_400_000).toISOString().slice(0, 10),
  }));
  const { request, calls } = fixtureRequest({ days });
  const refresh = (clock, previous) => withPublication(root, publish => refreshProfile({
    profile, artwork, request, now: clock, publish, previous, closedPeriod: true,
  }));
  const first = await refresh(now);
  assert.equal(calls[0][1].to, '2025-01-05T23:59:59.999Z');
  assert.equal(first.snapshot.period.endDate, '2025-01-05');
  assert.equal(first.snapshot.fetchedAt, now().toISOString());
  const second = await refresh(() => new Date('2025-01-06T23:00:00.000Z'), first.snapshot);
  assert.equal(second.changed, 0);
  assert.deepEqual(second.snapshot, first.snapshot);
});

function connection(key, rows, totalCount, endCursor = null, totalSize) {
  return {
    totalCount, [key]: rows, pageInfo: { hasNextPage: endCursor !== null, endCursor },
    ...(totalSize === undefined ? {} : { totalSize }),
  };
}

function edge(name, size, color = null) {
  return { size, node: { name, color } };
}

function repo(id, name, stars, languages, archived = false) {
  return {
    id, name, stargazerCount: stars, isArchived: archived, owner: { login: 'ABHIIX0' },
    visibility: 'PUBLIC', isPrivate: false, isFork: false, languages,
  };
}

function fixtureRequest({
  days = calendarFixture(), calendarTotal, changePage = (page) => page, changeLanguages = (page) => page,
} = {}) {
  const calls = [];
  const wiki = repo('R_b', 'Fixture-Archive', 7,
    connection('edges', [edge('Python', 30, '#3572A5')], 2, 'page-lang', 60), true);
  const profile = repo('R_a', 'Abhiix0', 11,
    connection('edges', [edge('Python', 40, '#3572a5'), edge('JavaScript', 20)], 2, null, 60));

  const request = async (query, variables) => {
    calls.push([query, variables]);
    if (query.includes('GrandLineCalendar')) {
      const totalContributions = calendarTotal ?? days.reduce((total, day) => total + day.contributionCount, 0);
      return { user: { login: username, contributionsCollection: {
        contributionCalendar: { totalContributions, weeks: [
          { contributionDays: [...days.slice(250)].reverse() },
          { contributionDays: days.slice(0, 250) },
        ] },
      } } };
    }
    if (query.includes('GrandLineRepositories')) {
      const page = variables.cursor === null
        ? connection('nodes', [wiki], 2, 'page-repo')
        : connection('nodes', [profile], 2);
      return { user: { login: username, repositories: changePage(page, variables) } };
    }
    assert.deepEqual(variables, { id: 'R_b', cursor: 'page-lang' });
    return { node: { ...wiki, languages: changeLanguages(connection('edges', [edge('Rust', 30)], 2, null, 60)) } };
  };
  return { request, calls };
}

async function workspace(t) {
  const temporary = await realpath(tmpdir());
  const box = await mkdtemp(join(temporary, 'grand-line-p03-test-'));
  t.after(async () => {
    const offset = relative(temporary, await realpath(box));
    assert.ok(offset.startsWith('grand-line-p03-test-') && !isAbsolute(offset));
    await rm(box, { recursive: true });
  });
  return box;
}

test('authenticates to the official endpoint and parses a successful GraphQL response', async () => {
  const request = createGithubClient({ token: testSecret, fetchImpl: async (url, options) => {
    assert.equal(url, 'https://api.github.com/graphql');
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.authorization, 'Bearer ' + testSecret);
    assert.deepEqual(JSON.parse(options.body), { query: 'query Fixture { viewer { login } }', variables: {} });
    return apiResponse({ data: { viewer: { login: username } } });
  } });
  assert.deepEqual(await request('query Fixture { viewer { login } }', {}), { viewer: { login: username } });
  assert.equal(await githubToken({ GITHUB_TOKEN: ' ' + testSecret + ' ' }), testSecret);
  assert.equal(await githubToken({ GH_TOKEN: testSecret }), testSecret);
});

test('reports credential and permission failures without exposing remote messages or tokens', async () => {
  for (const response of [
    apiResponse({ message: testSecret }, 401),
    apiResponse({ message: testSecret }, 403),
    apiResponse({ errors: [{ type: 'FORBIDDEN', message: testSecret }] }),
  ]) {
    const request = createGithubClient({ token: testSecret, fetchImpl: async () => response });
    await assert.rejects(request('query Fixture', {}), (error) => {
      assert.match(error.message, /access denied/i);
      assert.ok(!error.message.includes(testSecret));
      return true;
    });
  }
});

test('rejects partial GraphQL data, malformed bodies and non-retriable HTTP errors', async () => {
  const cases = [
    [apiResponse({ data: { fixture: 'partial' }, errors: [{ message: testSecret }] }), /GraphQL errors/],
    [new Response('invalid JSON'), /invalid GraphQL response/],
    [apiResponse({ message: testSecret }, 422), /HTTP 422/],
  ];
  for (const [response, expected] of cases) {
    const request = createGithubClient({ token: testSecret, fetchImpl: async () => response });
    await assert.rejects(request('query Fixture', {}), expected);
  }
});

test('retries bounded transient errors and aborts an in-flight request at its timeout', async () => {
  const waits = [];
  let calls = 0;
  const request = createGithubClient({
    token: testSecret, wait: async (time) => waits.push(time),
    fetchImpl: async () => ++calls === 1 ? apiResponse({}, 503) : apiResponse({ data: { ok: true } }),
  });
  assert.deepEqual(await request('query Fixture', {}), { ok: true });
  assert.equal(calls, 2);
  assert.deepEqual(waits, [350]);

  const timeout = createGithubClient({
    token: testSecret, timeoutMs: 5, attempts: 1, fetchImpl: (_url, { signal }) => new Promise((resolve, reject) => {
      const fallback = setTimeout(resolve, 200);
      signal.addEventListener('abort', () => {
        clearTimeout(fallback);
        reject(new Error(testSecret));
      }, { once: true });
    }),
  });
  await assert.rejects(timeout('query Fixture', {}), { message: 'GitHub GraphQL request timed out.' });
});

test('backs off for rate-limit headers and fails when the reset exceeds its retry budget', async () => {
  let calls = 0;
  const waits = [];
  const request = createGithubClient({
    token: testSecret, wait: async (time) => waits.push(time),
    fetchImpl: async () => ++calls === 1
      ? apiResponse({ message: 'You have exceeded a secondary rate limit. ' + testSecret }, 403, { 'retry-after': '2' })
      : apiResponse({ data: { ok: true } }),
  });
  assert.deepEqual(await request('query Fixture', {}), { ok: true });
  assert.deepEqual(waits, [2_000]);

  const primary = createGithubClient({
    token: testSecret, clock: () => 0,
    wait: async () => assert.fail('must not retry before the reset'),
    fetchImpl: async () => apiResponse({ errors: [{ message: testSecret }] }, 200,
      { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '60' }),
  });
  await assert.rejects(primary('query Fixture', {}), /rate limit reached/i);
});

test('collects multiple repository and language pages, authentic UTC dates, and consistent exact metrics', async () => {
  const { request, calls } = fixtureRequest();
  const snapshot = await collectGithubSnapshot(request, username, now);
  assert.deepEqual(snapshot.period, { startDate: '2024-01-08', endDate: '2025-01-06' });
  assert.equal(snapshot.contributions.length, 365);
  assert.ok(snapshot.contributions.some(({ date }) => date === '2024-02-29'));
  assert.equal(snapshot.contributions[0].count, 5);
  assert.equal(snapshot.contributions[100].count, 0);
  assert.equal(snapshot.fetchedAt, '2025-01-06T12:34:56.789Z');
  assert.deepEqual(snapshot.metrics, {
    totalContributions: '20', activeDays: 4, longestStreak: 3, repositoryCount: 2, stars: '18', languageBytes: '120',
  });
  assert.deepEqual(snapshot.repositories.map(({ name, archived }) => [name, archived]), [['Abhiix0', false], ['Fixture-Archive', true]]);
  assert.deepEqual(snapshot.languageDistribution.map(({ name, bytes, color, percentTenths }) => [name, bytes, color, percentTenths]), [
    ['Python', '70', '#3572a5', 583], ['Rust', '30', null, 250], ['JavaScript', '20', null, 167],
  ]);
  assert.equal(snapshot.languageDistribution.reduce((total, { percentTenths }) => total + percentTenths, 0), 1_000);
  assert.deepEqual(calls[0][1], { login: username, from: '2024-01-08T00:00:00.000Z', to: now().toISOString() });
  assert.match(calls[1][0], /ownerAffiliations: \[OWNER\], visibility: PUBLIC,\s+isFork: false/);
  assert.deepEqual(calls.slice(1).map(([, { cursor }]) => cursor), [null, 'page-repo', 'page-lang']);
  assert.equal(validateSnapshot(JSON.parse(JSON.stringify(snapshot)), username).status, 'ready');
});

test('supports an authentic zero-activity calendar and an empty language connection', async () => {
  const { request } = fixtureRequest({
    days: calendarFixture(() => 0),
    changePage: (page) => connection('nodes', [{ ...page.nodes[0], isEmpty: true, languages: null }], 1),
  });
  const snapshot = await collectGithubSnapshot(request, username, now);
  assert.equal(snapshot.metrics.totalContributions, '0');
  assert.equal(snapshot.metrics.activeDays, 0);
  assert.equal(snapshot.metrics.longestStreak, 0);
  assert.equal(snapshot.metrics.repositoryCount, 1);
  assert.deepEqual(snapshot.languageDistribution, []);
  assert.equal(calculateBounty(snapshot.metrics.totalContributions, 1_000_000), 0n);
});

test('rejects missing, duplicate, invalid and mismatched contribution dates or totals', async () => {
  const days = calendarFixture();
  for (const options of [
    { days: days.slice(1) },
    { days: [days[1], ...days.slice(1)] },
    { days: [{ ...days[0], date: '2024-02-30' }, ...days.slice(1)] },
    { days, calendarTotal: 9 },
  ]) {
    await assert.rejects(collectGithubSnapshot(fixtureRequest(options).request, username, now), /calendar/);
  }
});

test('rejects duplicate repositories, non-owned or private repositories, forks and stalled cursors', async () => {
  const duplicate = (page, { cursor }) => cursor ? { ...page, nodes: [{ ...page.nodes[0], id: 'R_b' }] } : page;
  const badRepositories = [
    duplicate,
    (page) => ({ ...page, nodes: [{ ...page.nodes[0], owner: { login: 'other' } }] }),
    (page) => ({ ...page, nodes: [{ ...page.nodes[0], isPrivate: true, visibility: 'PRIVATE' }] }),
    (page) => ({ ...page, nodes: [{ ...page.nodes[0], isFork: true }] }),
    (page) => ({ ...page, totalCount: 3, pageInfo: { hasNextPage: true, endCursor: 'page-repo' } }),
    (page, { cursor }) => cursor ? { ...page, totalCount: 4 } : page,
  ];
  for (const changePage of badRepositories) {
    await assert.rejects(collectGithubSnapshot(fixtureRequest({ changePage }).request, username, now), /repository/);
  }
  await assert.rejects(collectGithubSnapshot(fixtureRequest({
    changeLanguages: (page) => ({ ...page, totalSize: 61 }),
  }).request, username, now), /language/);
});

test('recomputes snapshot metrics and rejects inconsistent stored fields, identities and visibility metadata', async () => {
  const valid = await collectGithubSnapshot(fixtureRequest().request, username, now);
  const examples = [
    { ...emptySnapshot, contributions: [] },
    { ...valid, metrics: { ...valid.metrics, stars: '99' } },
    { ...valid, languageDistribution: [{ name: 'oops' }] },
    { ...valid, repositories: valid.repositories.map((repo) => ({ ...repo, private: true })) },
    { ...valid, contributions: [...valid.contributions].reverse() },
    { ...valid, fetchedAt: '2025-03-99T00:00:00.000Z' },
    { ...valid, username: 'NotAbhiix0' },
  ];
  for (const example of examples) assert.throws(() => validateSnapshot(example, username), /Invalid GitHub/);
  assert.equal(validateSnapshot(emptySnapshot, username).status, 'pending');
});

test('allocates fractional percentage remainders deterministically and calculates bounty with exact integers', () => {
  assert.deepEqual(roundedLanguageShares([{ bytes: 1n }, { bytes: 1n }, { bytes: 1n }]), [334, 333, 333]);
  assert.deepEqual(roundedLanguageShares([{ bytes: 0n }]), []);
  assert.equal(calculateBounty(1_870, 1_000_000), 1_870_000_000n);
  assert.equal(calculateBounty('9007199254740993', 1_000_000), 9_007_199_254_740_993_000_000n);
});

test('keeps the last successful snapshot and assets if a later API refresh fails', async (t) => {
  const root = await workspace(t);
  const [profile, artwork] = await inputs;
  const run = (request) => withPublication(root, (publish) => refreshProfile({ request, publish, profile, artwork, now }));
  await run(fixtureRequest().request);
  const snapshot = await readFile(join(root, 'data/github.json'), 'utf8');
  const candidate = await readFile(join(root, 'README.md'), 'utf8');
  const captainPath = 'assets/grand-line/static/statistics.svg';
  const captainStaticPath = 'assets/grand-line/static/statistics.svg';
  const captain = await readFile(join(root, captainPath), 'utf8');
  const captainStatic = await readFile(join(root, captainStaticPath), 'utf8');
  await assert.rejects(run(fixtureRequest({ days: calendarFixture().slice(1) }).request), /calendar/);
  assert.equal(await readFile(join(root, 'data/github.json'), 'utf8'), snapshot);
  assert.equal(await readFile(join(root, 'README.md'), 'utf8'), candidate);
  assert.equal(await readFile(join(root, captainPath), 'utf8'), captain);
  assert.equal(await readFile(join(root, captainStaticPath), 'utf8'), captainStatic);
});

test('preserves pending data and restores a partial publication after a file replacement fails', async (t) => {
  const root = await workspace(t);
  const [profile, artwork] = await inputs;
  await mkdir(join(root, 'data'));
  await writeFile(join(root, 'data/github.json'), JSON.stringify(emptySnapshot));
  await writeFile(join(root, 'README.md'), 'previous');
  await assert.rejects(withPublication(root, (publish) => refreshProfile({
    profile, artwork, publish, now, request: async () => { throw new Error('fixture API failure'); },
  })), /fixture API failure/);

  let attempts = 0;
  const replace = async (from, to) => {
    if (++attempts === 2) throw new Error('fixture replacement failure');
    await rename(from, to);
  };
  await assert.rejects(withPublication(root, (publish) => publish(new Map([
    ['README.md', 'replacement'], ['data/github.json', 'replacement'],
  ])), { replace }), /fixture replacement failure/);
  assert.equal(await readFile(join(root, 'README.md'), 'utf8'), 'previous');
  assert.deepEqual(JSON.parse(await readFile(join(root, 'data/github.json'), 'utf8')), emptySnapshot);
  assert.equal(await recoverPublication(root), false);
});

test('renders and checks a ready snapshot offline, deterministically and with bounded large-value typography', async (t) => {
  const root = await workspace(t);
  const [configured, artwork] = await inputs;
  const profile = { ...configured, publishReadme: false };
  const fixture = await collectGithubSnapshot(fixtureRequest().request, username, now);
  const large = buildSnapshot({
    ...fixture,
    contributions: fixture.contributions.map((day, index) => ({ ...day, count: index === 0 ? Number.MAX_SAFE_INTEGER : 0 })),
    repositories: fixture.repositories.map((repo) => ({ ...repo, stars: Number.MAX_SAFE_INTEGER })),
  });
  const expected = generatedFiles(profile, artwork, large);
  assert.deepEqual(generatedFiles(profile, artwork, large), expected);
  await mkdir(join(root, 'config'));
  await mkdir(join(root, 'data'));
  await writeFile(join(root, 'config/profile.json'), JSON.stringify(profile));
  await writeFile(join(root, 'data/github.json'), JSON.stringify(large));
  assert.match(await runProfileCommand(root, 'render'), /offline/);
  assert.match(await runProfileCommand(root, 'check'), /Verified 15 generated files/);
  const wanted = await readFile(join(root, 'assets/grand-line/animated/wanted.svg'), 'utf8');
  assert.match(wanted, /฿ 9,007,199,254,740,991,000,000/);
  const bountySize = Number(wanted.match(/font-size="([\d.]+)"[^>]*>฿ 9,007/)?.[1]);
  assert.ok(bountySize >= 16 && bountySize < 25, 'large bounty stays within the poster type block');
  const captain = await readFile(join(root, 'assets/grand-line/static/statistics.svg'), 'utf8');
  assert.match(captain, /18,014,398,509,481,982/);
  assert.doesNotMatch(captain, /Refreshed Jan 6, 2025 UTC/);
  assert.equal((await loadSnapshot(username, join(root, 'data/github.json'))).fetchedAt, now().toISOString());
  assert.match(captain, /data-language="Python"[^>]*fill="#49a9dc"/);
});

test('recovers a durable journal left by an interrupted process', async (t) => {
  const root = await workspace(t);
  const stage = join(root, '.grand-line-publication');
  await mkdir(stage);
  await mkdir(join(root, 'preview'));
  await writeFile(join(root, 'README.md'), 'interrupted production');
  await writeFile(join(root, 'preview/p02.html'), 'interrupted preview');
  await writeFile(join(stage, 'owner'), '0');
  await writeFile(join(stage, 'old-0'), 'last successful production');
  await writeFile(join(stage, 'journal.json'), JSON.stringify([
    { path: 'README.md', existed: true },
    { path: 'preview/p02.html', existed: false },
  ]));
  assert.equal(await recoverPublication(root), true);
  assert.equal(await readFile(join(root, 'README.md'), 'utf8'), 'last successful production');
  await assert.rejects(readFile(join(root, 'preview/p02.html')), { code: 'ENOENT' });
});

test('cutover publishes one canonical README and rolls it back if the snapshot replacement fails', async (t) => {
  const root = await workspace(t);
  const [configured, artwork] = await inputs;
  const candidate = { ...configured, publishReadme: false };
  const profile = { ...candidate, publishReadme: true };
  await mkdir(join(root, 'config'));
  await writeFile(join(root, 'config/profile.json'), JSON.stringify(candidate));
  await writeFile(join(root, 'README.md'), 'legacy');
  await assert.rejects(runProfileCommand(root, 'refresh-production'), /cutover is disabled/);
  assert.equal(await readFile(join(root, 'README.md'), 'utf8'), 'legacy');
  assert.throws(() => productionDataToken({ GITHUB_TOKEN: 'unapproved' }), /PROFILE_DATA_TOKEN is required/);
  assert.equal(productionDataToken({ PROFILE_DATA_TOKEN: ' fixture ', GITHUB_TOKEN: 'unapproved' }), 'fixture');
  assert.throws(() => generatedFiles(profile, artwork, emptySnapshot), /ready snapshot/);

  const run = (request, replace) => withPublication(root, (publish) =>
    refreshProfile({ request, publish, profile, artwork, now }), { replace });
  const ready = await run(fixtureRequest().request);
  const paths = productionManifest(profile, artwork, ready.snapshot);
  assert.equal(paths.at(-1), 'data/github.json');
  const before = await Promise.all(paths.map(path => readFile(join(root, path), 'utf8')));
  assert.equal(paths.filter(path => /README.*\.md$/.test(path)).length, 1);
  await writeFile(join(root, 'config/profile.json'), JSON.stringify(profile));
  assert.match(await runProfileCommand(root, 'render'), /Updated 0 files/);
  assert.match(await runProfileCommand(root, 'check'), /Verified 15 generated files/);

  await assert.rejects(run(fixtureRequest({ days: calendarFixture(() => 2) }).request, async (from, to) => {
    if (to === join(root, 'data/github.json')) throw new Error('snapshot replacement blocked');
    await rename(from, to);
  }), /snapshot replacement blocked/);
  assert.deepEqual(await Promise.all(paths.map(path => readFile(join(root, path), 'utf8'))), before);
});
