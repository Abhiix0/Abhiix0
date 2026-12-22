import { isDeepStrictEqual } from 'node:util';
import { activityMetrics, aggregateLanguages, languageDistribution, roundedLanguageShares } from './snapshot-view.mjs';

const dayMs = 86_400_000;
const windowDays = 365;
export const emptySnapshot = Object.freeze({
  schemaVersion: 1, status: 'pending', fetchedAt: null, period: null, contributions: null, repositories: null,
});
const usernamePattern = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timestampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const idPattern = /^[a-z\d_+/=-]{1,256}$/i;
const repoNamePattern = /^[a-z\d_.-]{1,100}$/i;
const colorPattern = /^#[a-f\d]{6}$/i;

function requireValid(condition, label) {
  if (!condition) throw new TypeError('Invalid GitHub ' + label + '.');
}

const calendarDate = (milliseconds) => new Date(milliseconds).toISOString().slice(0, 10);
const utcMidnight = (date) => Date.parse(date + 'T00:00:00Z');
export const nonnegativeInteger = (value) => Number.isSafeInteger(value) && value >= 0;
export const sameLogin = (login, username) => typeof login === 'string' && login.toLowerCase() === username.toLowerCase();

export function reportingPeriod(now) {
  const endDate = now.toISOString().slice(0, 10);
  return { startDate: calendarDate(utcMidnight(endDate) - (windowDays - 1) * dayMs), endDate };
}

function validDate(date) {
  return typeof date === 'string' && datePattern.test(date) &&
    Number.isFinite(utcMidnight(date)) && calendarDate(utcMidnight(date)) === date;
}

export function normalizeCalendar(records, period) {
  const start = period?.startDate;
  const end = period?.endDate;
  requireValid(validDate(start) && validDate(end) && utcMidnight(end) - utcMidnight(start) === (windowDays - 1) * dayMs, '365-day UTC reporting period');
  requireValid(Array.isArray(records) && records.length === windowDays, 'calendar day count');
  for (const record of records) {
    requireValid(validDate(record?.date) && nonnegativeInteger(record.count), 'calendar day');
  }
  const sorted = records.map(({ date, count }) => ({ date, count })).sort((a, b) => compare(a.date, b.date));
  for (const [index, { date }] of sorted.entries()) {
    requireValid(date === calendarDate(utcMidnight(start) + index * dayMs), 'calendar sequence (missing, duplicate, or out-of-range date)');
  }
  return sorted;
}

const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

export function normalizeRepositories(repositories) {
  requireValid(Array.isArray(repositories), 'repository list');
  const ids = new Set();
  const names = new Set();
  return repositories.map((repo) => {
    requireValid(typeof repo?.id === 'string' && idPattern.test(repo.id) &&
      typeof repo.name === 'string' && repoNamePattern.test(repo.name) &&
      typeof repo.archived === 'boolean' && nonnegativeInteger(repo.stars) &&
      Array.isArray(repo.languages), 'public repository record');
    const nameKey = repo.name.toLowerCase();
    requireValid(!ids.has(repo.id) && !names.has(nameKey), 'duplicate public repository');
    ids.add(repo.id);
    names.add(nameKey);

    const languages = new Set();
    const normalized = repo.languages.map((language) => {
      requireValid(typeof language?.name === 'string' && language.name.trim() === language.name &&
        language.name.length > 0 && language.name.length <= 128 && nonnegativeInteger(language.bytes) &&
        (language.color === null || (typeof language.color === 'string' && colorPattern.test(language.color))), 'repository language');
      requireValid(!languages.has(language.name), 'duplicate repository language');
      languages.add(language.name);
      return { name: language.name, bytes: language.bytes, color: language.color?.toLowerCase() ?? null };
    }).sort((a, b) => compare(a.name, b.name));

    return { id: repo.id, name: repo.name, archived: repo.archived, stars: repo.stars, languages: normalized };
  }).sort((a, b) => compare(a.id, b.id));
}

export function buildSnapshot({ username, fetchedAt, period, contributions, repositories }) {
  requireValid(typeof username === 'string' && usernamePattern.test(username), 'snapshot username');
  requireValid(typeof fetchedAt === 'string' && timestampPattern.test(fetchedAt) &&
    Number.isFinite(Date.parse(fetchedAt)) && new Date(fetchedAt).toISOString() === fetchedAt, 'snapshot refresh timestamp');
  const days = normalizeCalendar(contributions, period);
  requireValid(period.endDate <= fetchedAt.slice(0, 10), 'snapshot refresh date before reporting end');
  const repos = normalizeRepositories(repositories);
  const { totalContributions, activeDays, longestStreak } = activityMetrics(days);
  const ranked = aggregateLanguages(repos);
  const distribution = languageDistribution(repos);
  const rounded = roundedLanguageShares(distribution);
  return {
    schemaVersion: 1, status: 'ready', username, fetchedAt,
    period: { startDate: period.startDate, endDate: period.endDate },
    contributions: days,
    repositories: repos,
    metrics: {
      totalContributions: String(totalContributions), activeDays, longestStreak,
      repositoryCount: repos.length, stars: String(repos.reduce((total, { stars }) => total + BigInt(stars), 0n)),
      languageBytes: String(ranked.reduce((total, { bytes }) => total + bytes, 0n)),
    },
    languageTotals: ranked.map(({ name, bytes, color }) => ({ name, bytes: String(bytes), color })),
    languageDistribution: distribution.map(({ name, bytes, color }, index) => ({
      name, bytes: String(bytes), color: color ?? null, percentTenths: rounded[index],
    })),
  };
}

export function validateSnapshot(snapshot, username) {
  if (snapshot?.status === 'pending') {
    requireValid(isDeepStrictEqual(snapshot, emptySnapshot), 'pending snapshot');
    return snapshot;
  }

  requireValid(snapshot?.status === 'ready' && snapshot.schemaVersion === 1, 'snapshot schema version or status');
  requireValid(!username || sameLogin(snapshot.username, username), 'snapshot account');
  requireValid(isDeepStrictEqual(snapshot, buildSnapshot(snapshot)), 'snapshot metrics, ordering or fields');
  return snapshot;
}
