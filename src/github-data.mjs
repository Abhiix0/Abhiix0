import {
  buildSnapshot, nonnegativeInteger, normalizeCalendar, reportingPeriod, sameLogin, validateSnapshot,
} from './github-snapshot.mjs';

const calendarQuery = `query GrandLineCalendar($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

const eligibility = 'id owner { login } visibility isPrivate isFork';
const languageFields = 'totalCount totalSize pageInfo { hasNextPage endCursor } edges { size node { name color } }';
const reposQuery = `query GrandLineRepositories($login: String!, $cursor: String) {
  user(login: $login) {
    login
    repositories(first: 100, after: $cursor, ownerAffiliations: [OWNER], visibility: PUBLIC,
      isFork: false, orderBy: {field: CREATED_AT, direction: ASC}) {
      totalCount pageInfo { hasNextPage endCursor }
      nodes {
        ${eligibility} name isArchived isEmpty stargazerCount
        languages(first: 20) { ${languageFields} }
      }
    }
  }
}`;

const languagesQuery = `query GrandLineLanguages($id: ID!, $cursor: String) {
  node(id: $id) {
    ... on Repository {
      ${eligibility}
      languages(first: 100, after: $cursor) { ${languageFields} }
    }
  }
}`;

function expect(condition, message) {
  if (!condition) throw new Error('GitHub ' + message + '.');
}

function account(data, login) {
  expect(sameLogin(data?.user?.login, login), 'did not return the configured account');
  return data.user;
}

function verifyEligible(repo, login) {
  expect(typeof repo?.id === 'string' && sameLogin(repo.owner?.login, login) &&
    repo.visibility === 'PUBLIC' && repo.isPrivate === false && repo.isFork === false,
  'returned a repository outside the public, owned, non-fork selection');
}

async function pages(first, next, key, label, hasSizes = false) {
  const rows = [];
  const cursors = new Set();
  const total = first?.totalCount;
  const totalSize = first?.totalSize;
  expect(nonnegativeInteger(total) && (!hasSizes || nonnegativeInteger(totalSize)), 'returned invalid ' + label + ' totals');

  let page = first;
  for (;;) {
    expect(page?.totalCount === total && (!hasSizes || page.totalSize === totalSize) &&
      Array.isArray(page[key]) && typeof page.pageInfo?.hasNextPage === 'boolean',
    'returned an incomplete or inconsistent ' + label + ' page');
    rows.push(...page[key]);
    expect(rows.length <= total, 'returned too many ' + label + ' entries');
    if (!page.pageInfo.hasNextPage) break;
    const cursor = page.pageInfo.endCursor;
    expect(typeof cursor === 'string' && cursor.length > 0 && !cursors.has(cursor) &&
      page[key].length > 0 && rows.length < total && cursors.size < 1_000,
    'returned invalid or repeated ' + label + ' pagination');
    cursors.add(cursor);
    page = await next(cursor);
  }

  expect(rows.length === total, 'returned an incomplete ' + label + ' connection');
  return rows;
}

async function repositoryLanguages(request, repo, login) {
  const page = repo.languages;
  if (page === null && repo.isEmpty === true) return [];
  const first = page?.edges === null && page.totalCount === 0 && page.totalSize === 0
    ? { ...page, edges: [] }
    : page;
  const edges = await pages(first, async (cursor) => {
    const { node } = await request(languagesQuery, { id: repo.id, cursor });
    verifyEligible(node, login);
    expect(node.id === repo.id, 'returned a different repository during language pagination');
    return node.languages;
  }, 'edges', 'language', true);

  let size = 0n;
  for (const edge of edges) {
    expect(nonnegativeInteger(edge?.size) && edge.node && typeof edge.node.name === 'string' &&
      (edge.node.color === null || typeof edge.node.color === 'string'), 'returned an invalid language edge');
    size += BigInt(edge.size);
  }
  expect(size === BigInt(page.totalSize), 'returned inconsistent language byte totals');
  return edges.map(({ size, node }) => ({ name: node.name, bytes: size, color: node.color }));
}

export async function collectGithubSnapshot(request, username, now = () => new Date(), { closedPeriod = false } = {}) {
  const started = now();
  const cutoff = closedPeriod
    ? new Date(Date.parse(started.toISOString().slice(0, 10) + 'T00:00:00Z') - 1)
    : started;
  const period = reportingPeriod(cutoff);
  const user = account(await request(calendarQuery, {
    login: username, from: period.startDate + 'T00:00:00.000Z', to: cutoff.toISOString(),
  }), username);
  const calendar = user.contributionsCollection?.contributionCalendar;
  expect(Array.isArray(calendar?.weeks) && nonnegativeInteger(calendar.totalContributions), 'returned an invalid contribution calendar');
  const entries = [];
  for (const week of calendar.weeks) {
    expect(Array.isArray(week?.contributionDays), 'returned an incomplete calendar week');
    for (const day of week.contributionDays) entries.push({ date: day?.date, count: day?.contributionCount });
  }
  const contributions = normalizeCalendar(entries, period);
  expect(contributions.reduce((total, day) => total + BigInt(day.count), 0n) === BigInt(calendar.totalContributions),
    'returned a calendar total inconsistent with the daily counts');

  const repoPage = async (cursor) => account(await request(reposQuery, { login: username, cursor }), username).repositories;
  const rows = await pages(await repoPage(null), repoPage, 'nodes', 'repository');
  const ids = new Set();
  const names = new Set();
  for (const repo of rows) {
    verifyEligible(repo, username);
    expect(typeof repo.name === 'string' && !ids.has(repo.id) && !names.has(repo.name.toLowerCase()), 'returned a duplicate or unnamed repository');
    ids.add(repo.id);
    names.add(repo.name.toLowerCase());
  }
  const repositories = [];
  for (const repo of rows) {
    repositories.push({
      id: repo.id, name: repo.name, archived: repo.isArchived, stars: repo.stargazerCount,
      languages: await repositoryLanguages(request, repo, username),
    });
  }

  const snapshot = buildSnapshot({ username, fetchedAt: now().toISOString(), period, contributions, repositories });
  return validateSnapshot(snapshot, username);
}
