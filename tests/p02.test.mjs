import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { loadSnapshot, loadProfile } from '../src/config.mjs';
import { composeProfile } from '../src/profile-composition.mjs';
import { renderProfilePreview } from '../src/profile-preview.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import {
  contributionCalendar, contributionIntensity, languageDistribution, summarizeSnapshot,
} from '../src/snapshot-view.mjs';

const root = new URL('../', import.meta.url);
const assetRoot = 'assets/grand-line/';
const inputs = Promise.all([loadProfile(), loadArtwork(), Promise.resolve(emptySnapshot)]);
import { emptySnapshot } from '../src/github-snapshot.mjs';
const output = inputs.then(([profile, artwork, snapshot]) => composeProfile(profile, artwork, snapshot));
const texts = (svg) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map(([, text]) => text);

async function read(path) {
  return (await readFile(new URL(path, root), 'utf8')).replaceAll('\r\n', '\n');
}

function exampleDays(startDate, counts = {}) {
  return Array.from({ length: 365 }, (_, index) => {
    const start = Date.parse(startDate + 'T00:00:00Z');
    return {
      date: new Date(start + index * 86_400_000).toISOString().slice(0, 10),
      count: counts[index] ?? 0,
    };
  });
}

function exampleSnapshot() {
  return {
    schemaVersion: 1,
    status: 'ready',
    fetchedAt: '2024-12-30T18:00:00Z',
    period: { startDate: '2024-01-01', endDate: '2024-12-30' },
    contributions: exampleDays('2024-01-01', { 0: 2, 1: 5, 59: 9, 364: 14 }),
    repositories: [
      { id: 'r1', name: 'Alpha', stars: 7, languages: [
        { name: 'JavaScript', bytes: 200 }, { name: 'Python', bytes: 100 },
      ] },
      { id: 'r2', name: 'Beta', stars: 11, languages: [
        { name: 'JavaScript', bytes: 100 }, { name: 'Rust', bytes: 100 }, { name: 'A<&', bytes: 100 },
      ] },
    ],
  };
}

test('assembles the six configurable modules in order with nine resolving relative image paths', async () => {
  const { assets, readme } = await output;
  const items = [...readme.matchAll(/<img src="([^"]+)" width="([^"]+)" align="top" alt="([^"]+)">/g)];
  const paths = items.map(([, path]) => path);
  assert.deepEqual(paths, [
    'animated/hero.svg', 'animated/wanted.svg', 'animated/contribution-log.svg',
    'static/statistics.svg', 'static/arsenal.svg',
    'static/navigation/portfolio.svg', 'static/navigation/repositories.svg',
    'static/navigation/linkedin.svg', 'animated/navigation/email.svg',
  ].map((path) => assetRoot + path));
  assert.deepEqual(items.map(([, , width]) => width), [
    '100%', '100%', '100%', '100%', '100%', '50%', '50%', '50%', '50%',
  ]);
  const sources = [...readme.matchAll(/<source media="\(prefers-reduced-motion: reduce\)" srcset="([^"]+)">/g)].map(([, path]) => path);
  assert.deepEqual(sources, [
    'static/hero.svg', 'static/wanted.svg',
    'static/contribution-log.svg', 'static/navigation/email.svg',
  ].map((path) => assetRoot + path));
  assert.match(readme, /max-width: 600px[^>]+static\/arsenal-narrow.svg/);
  for (const path of [...paths, ...sources]) {
    assert.ok(assets.has(path.slice(assetRoot.length)), path);
  }
  assert.equal([...readme.matchAll(/<\/a><a href=/g)].length, 2);
  assert.doesNotMatch(readme, /(?:featured projects|project showcase)/i);
  for (const path of paths) assert.ok((await read(path)).length > 0, path);
});

test('takes all navigation destinations and introduction text from configuration and escapes the candidate HTML', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const edited = structuredClone(profile);
  edited.links = {
    portfolio: 'https://example.test/portfolio?a=1&b=2',
    repositories: 'https://example.test/repository',
    linkedin: 'https://example.test/linkedin',
    email: 'north+crew@example.test',
  };
  edited.displayName = 'Captain <North> & Crew';
  const { readme, assets } = composeProfile(edited, artwork, snapshot);
  assert.deepEqual([...readme.matchAll(/<a href="([^"]+)">(?:<picture>|<img)/g)].map(([, href]) => href), [
    'https://example.test/portfolio?a=1&amp;b=2',
    edited.links.repositories, edited.links.linkedin, 'mailto:north%2Bcrew@example.test',
  ]);
  assert.match(readme, /<a href="mailto:north%2Bcrew@example.test"><picture><source[^>]+static\/navigation\/email\.svg"><img[^>]+animated\/navigation\/email\.svg"[^>]+><\/picture><\/a>/);
  assert.ok(readme.includes('Captain &lt;North&gt; &amp; Crew'));
  assert.ok(assets.get('animated/wanted.svg').includes('Captain &lt;North&gt; &amp; Crew'));
  assert.ok(assets.get('static/wanted.svg').includes('Captain &lt;North&gt; &amp; Crew'));
});

test('reproduces the checked-in candidate, the exact markup in the preview, and all generated images', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const expected = await output;
  assert.deepEqual(composeProfile(profile, artwork, snapshot), expected);
  const version = composeProfile(profile, artwork, await loadSnapshot(profile.githubUsername));
  assert.equal(await read('README.md'), version.readme);
  const preview = await read('preview/p02.html');
  assert.ok(preview.includes(version.readme));
  assert.equal(preview, renderProfilePreview(profile.headline, version.readme, version.sections));
  for (const [path, svg] of version.assets) assert.equal(await read(assetRoot + path), svg, path);
});

test('can independently enable and reorder modules without adding unrelated images', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { sections, assets } = composeProfile(profile, artwork, snapshot, [
    { id: 'socials', enabled: true }, { id: 'hero', enabled: false }, { id: 'statistics', enabled: true },
  ]);
  assert.deepEqual(sections.map(section => section.id), ['socials','statistics']);
  assert.equal(assets.size, 6);
  assert.throws(() => composeProfile(profile, artwork, snapshot, [
    { id: 'hero', enabled: true }, { id: 'hero', enabled: true },
  ]), /Invalid section layout/);
});

test('publishes a visibly pending snapshot with no invented bounty, counts or byte shares', async () => {
  const { assets, readme } = await output;
  const wanted = assets.get('animated/wanted.svg');
  const log = assets.get('animated/contribution-log.svg');
  const captain = assets.get('static/statistics.svg');
  assert.match(wanted, />Pending GitHub data</);
  assert.match(log, />Contribution data pending</);
  assert.deepEqual(texts(log).filter((label) => label === 'Total unavailable'), ['Total unavailable']);
  assert.deepEqual(texts(captain).filter((label) => label === 'Unavailable'), Array(5).fill('Unavailable'));
  assert.match(captain, />Language data unavailable</);
  assert.ok(readme.includes('GitHub contribution data is pending'));
  for (const svg of [wanted, log, captain]) assert.doesNotMatch(svg, />\d[\d,.]*%?</);
  assert.doesNotMatch(log, /<title>\d{4}-\d{2}-\d{2}:/);
  assert.doesNotMatch(captain, /data-language="/);
});

test('aligns 365 UTC days to Sunday columns through leap day and partial first and last weeks', () => {
  const { days, months } = contributionCalendar(exampleDays('2024-01-01'));
  assert.equal(days.length, 365);
  assert.deepEqual(days[0], { date: '2024-01-01', count: 0, column: 0, row: 1 });
  assert.deepEqual(days[6], { date: '2024-01-07', count: 0, column: 1, row: 0 });
  assert.deepEqual(days[59], { date: '2024-02-29', count: 0, column: 8, row: 4 });
  assert.deepEqual(days.at(-1), { date: '2024-12-30', count: 0, column: 52, row: 1 });
  assert.deepEqual(months.slice(0, 2), [{ label: 'Jan', column: 0 }, { label: 'Feb', column: 4 }]);
  const saturdayStart = contributionCalendar(exampleDays('2024-01-06'));
  assert.deepEqual(saturdayStart.days[0], { date: '2024-01-06', count: 0, column: 0, row: 6 });
  assert.deepEqual(saturdayStart.days[1], { date: '2024-01-07', count: 0, column: 1, row: 0 });
  assert.deepEqual(saturdayStart.days.at(-1), { date: '2025-01-04', count: 0, column: 52, row: 6 });
  assert.deepEqual([0, 1, 4, 8, 12, 999].map(contributionIntensity), [0, 1, 2, 3, 4, 4]);
});

test('renders calendar metrics and language shares by repository bytes using an isolated ready fixture', async () => {
  const [profile, artwork] = await inputs;
  const snapshot = exampleSnapshot();
  const view = summarizeSnapshot(snapshot);
  assert.equal(view.totalContributions, 30n);
  assert.equal(view.activeDays, 4);
  assert.equal(view.longestStreak, 2);
  assert.equal(view.repositoryCount, 2);
  assert.equal(view.stars, 18n);
  assert.deepEqual(view.languages[0], { name: 'JavaScript', bytes: 300n, fraction: .5 });

  const { assets } = composeProfile(profile, artwork, snapshot);
  const calendar = assets.get('animated/contribution-log.svg');
  assert.equal([...calendar.matchAll(/<title>\d{4}-\d{2}-\d{2}:/g)].length, 365);
  assert.match(calendar, /y="211"[^>]*fill="#34acac"[^>]*><title>2024-02-29: 9/);
  assert.match(calendar, /from Jan 1, 2024 through Dec 30, 2024 UTC/);
  assert.ok(assets.get('animated/wanted.svg').includes('฿ ' + (30n * BigInt(profile.bountyMultiplier)).toLocaleString('en-US')));
  const captain = assets.get('static/statistics.svg');
  assert.match(captain, /data-language="JavaScript" x="43\.000" y="103" width="457\.000"/);
  assert.match(captain, /data-language="A&lt;&amp;"/);
  assert.ok(texts(captain).includes('JavaScript 50%'));
  assert.ok(texts(captain).some(label => label.endsWith('16.7%')));
  assert.match(composeProfile(profile, artwork, { ...snapshot, repositories: [] }).assets.get('static/statistics.svg'),
    />No repository language bytes detected</);
});

test('combines long language tails without discarding their bytes', () => {
  const languages = Array.from({ length: 8 }, (_, index) => ({ name: 'Language ' + index, bytes: index + 1 }));
  const ranked = languageDistribution([{ languages }]);
  assert.equal(ranked.length, 6);
  assert.deepEqual(ranked.at(-1), { name: 'Other languages', bytes: 6n, fraction: 6 / 36 });
  assert.ok(Math.abs(ranked.reduce((total, { fraction }) => total + fraction, 0) - 1) < Number.EPSILON);
});

test('keeps all candidate SVG markup accessible and free of scripts and external resources', async () => {
  const { assets } = await output;
  for (const [path, svg] of assets) {
    const header = svg.match(/<svg\b[^>]*role="img" aria-labelledby="([^"]+)" aria-describedby="([^"]+)"/);
    assert.ok(header, path);
    assert.ok(svg.includes(`<title id="${header[1]}">`), path);
    assert.ok(svg.includes(`<desc id="${header[2]}">`), path);
    assert.doesNotMatch(svg, /<\s*(?:script|foreignObject|iframe|object|embed|animate\w*|set)\b|<!DOCTYPE|<!ENTITY|\son[a-z]+\s*=/i, path);
    assert.doesNotMatch(svg.replace(' xmlns="http://www.w3.org/2000/svg"', ''), /https?:\/\/|javascript:|@import/i, path);
    for (const [, reference] of svg.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      assert.match(reference, /^(?:#[a-z\d-]+|data:image\/webp;base64,[a-z\d+/]+=*)$/i, path);
    }
    for (const [, reference] of svg.matchAll(/url\(([^)]+)\)/g)) {
      if (!reference.startsWith('#')) {
        assert.match(reference, /^data:font\/woff;base64,[a-z\d+/]+=*$/i, path);
      }
    }
    for (const [, reference] of svg.matchAll(/url\(#([a-z\d-]+)\)/g)) {
      assert.ok(svg.includes(`id="${reference}"`), `${path}: ${reference}`);
    }
  }
});
