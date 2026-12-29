import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProfile, loadSnapshot } from '../src/config.mjs';
import { composeProfile } from '../src/profile-composition.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import { renderWanted } from '../src/renderers/bounty.mjs';
import { contributionIntensity, formatNumber, roundedLanguageShares, summarizeSnapshot } from '../src/snapshot-view.mjs';

const inputs = Promise.all([loadProfile(), loadArtwork(), loadSnapshot('Abhiix0')]);
const approved = [
  ['Languages', 'Python|Rust|TypeScript|JavaScript|SQL'],
  ['Frontend', 'React|Next.js|HTML5|CSS3'],
  ['Backend & Databases', 'FastAPI|Node.js|SQLAlchemy|Alembic|PostgreSQL|Supabase'],
  ['AI & Agents', 'MCP|LLM APIs|AI agents'],
  ['Systems & DevOps', 'Tauri|Docker|Git|GitHub|GitHub Actions|Linux|Cloudflare Pages'],
  ['Developer Tooling & Testing', 'Typer|Rich|uv|PyPI|pytest|Ruff|unittest'],
];

test('the candidate removes obsolete copy and retains a stable, exact wanted notice', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets, readme } = composeProfile(profile, artwork, snapshot);
  const poster = assets.get('animated/wanted.svg');
  assert.doesNotMatch(readme + assets.get('animated/hero.svg') + poster, /Builder first|I build web applications/);
  assert.deepEqual([...assets.get('animated/hero.svg').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(([, text]) => text), ['Abhiix0']);
  assert.match(poster, />DEAD OR ALIVE</);
  assert.match(poster, />ABHINAV SAI</);
  assert.match(poster, /class="paper-opening"/);
  assert.match(poster, /Fictional contribution-based bounty/);
  assert.doesNotMatch(poster, />[^<]*(?:BOUNTY|Fictional profile score)[^<]*<\/text>/);
  for (const [amount, expected] of [[0n, '฿ 0'], [null, 'Pending GitHub data'],
    [9_007_199_254_740_991_000_000n, '฿ 9,007,199,254,740,991,000,000']]) {
    const output = renderWanted(profile, artwork['wanted-portrait'], artwork['wanted-parchment'], amount);
    assert.ok(output.includes('>' + expected + '</text>'));
    const textTag = [...output.matchAll(/<text ([^>]+)>([^<]+)<\/text>/g)].find(([, , value]) => value === expected);
    assert.match(textTag[1], /text-anchor="middle" x="620"/);
  }
});

test('the clipped voyage preserves each validated day, position and intensity across variants', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets } = composeProfile(profile, artwork, snapshot);
  const { calendar, totalContributions } = summarizeSnapshot(snapshot);
  const colors = ['#154550', '#22656b', '#237f83', '#34acac', '#75e4d5'];
  const columns = calendar.days.at(-1).column + 1;
  const rows = calendar.days.map(({ date, count, column, row }) => [
    (26 + column * (948 / columns)).toFixed(3), String(115 + row * 24),
    colors[contributionIntensity(count)], date, String(count),
  ]);
  for (const mode of ['animated', 'static']) {
    const svg = assets.get(mode + '/contribution-log.svg');
    const cells = [...svg.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="[^"]+" height="18" rx="3.5" fill="([^"]+)"><title>(\d{4}-\d{2}-\d{2}): (\d+)<\/title>/g)];
    assert.equal(cells.length, 365);
    assert.deepEqual(cells.map((match) => match.slice(1)), rows);
    assert.match(svg, /data-layer="voyage"><g clip-path="url\(#voyage-ocean-clip\)"/);
    assert.match(svg, /class="voyage-rest"/);
    assert.equal(svg.includes('data-motion="voyage-travel"'), mode === 'animated');
    assert.equal(svg.includes('voyage-discovery'), mode === 'animated');
    if (mode === 'animated') {
      assert.match(svg, /@supports \(offset-path:[\s\S]+\.voyage-discovery[^}]+animation/);
      assert.match(svg, /data-layer="calendar"[\s\S]+data-layer="voyage"/);
    } else {
      assert.doesNotMatch(svg, /voyage-shadow|voyage-discovery|voyage-needle/);
    }
    assert.ok(svg.includes(`>${formatNumber(totalContributions)} contributions<`), 'Visible total should match the ready snapshot');
  }
});

test('every curated technology has a unique, locally embedded icon and an accessible label', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets, readme } = composeProfile(profile, artwork, snapshot);
  const stack = assets.get('static/arsenal.svg');
  const narrow = assets.get('static/arsenal-narrow.svg');
  assert.deepEqual(profile.technologyCategories.map(({ domain, technologies }) =>
    [domain, technologies.map(({ name }) => name).join('|')]), approved);
  const ids = profile.technologyCategories.flatMap(({ technologies }) => technologies.map(({ id }) => id));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 32);
  const iconIds = svg => [...svg.matchAll(/data-tech-icon="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(iconIds(stack).toSorted(), ids.toSorted());
  assert.deepEqual(iconIds(narrow), iconIds(stack));
  assert.deepEqual(iconIds(stack).slice(0, 12), ['python','rust','typescript','javascript','react','next-js',
    'fastapi','node-js','postgresql','docker','tauri','mcp']);
  assert.doesNotMatch(readme + stack, /East Blue|Water 7|Enies Lobby|Egghead|Wano/);
  for (const [, names] of approved) {
    for (const name of names.split('|')) {
      assert.ok(narrow.includes('data-tech-label="' + name + '"'), name);
      assert.ok(readme.includes(name), name);
    }
  }
  const rowCounts = svg => [...svg.matchAll(/data-tier-row="\d+" data-items="(\d+)"/g)].map(([, count]) => Number(count));
  assert.deepEqual(rowCounts(stack), [6, 6, 7, 7, 6]);
  assert.deepEqual(rowCounts(narrow), [3, 3, 3, 3, 4, 4, 4, 4, 4]);
  for (const svg of [stack, narrow]) {
    const height = Number(svg.match(/viewBox="0 0 1000 (\d+)"/)[1]);
    const lastRow = svg.slice(svg.lastIndexOf('data-tier-row='));
    const labels = [...lastRow.matchAll(/<text[^>]+ x="([\d.]+)" y="(\d+)"/g)];
    assert.ok(Math.max(...labels.map(([, , y]) => Number(y))) < height - 30);
    assert.ok(Math.abs(Number(labels[0][1]) + Number(labels.at(-1)[1]) - 1000) < .01);
    assert.match(svg, />GitHub<\/text><text[^>]+>Actions<\/text>/);
    assert.match(svg, />Cloudflare<\/text><text[^>]+>Pages<\/text>/);
  }
});

test('Captain’s Log uses the validated byte percentages with no extra module', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets, readme } = composeProfile(profile, artwork, snapshot);
  const captain = assets.get('static/statistics.svg');
  const view = summarizeSnapshot(snapshot);
  assert.ok(view.fetchedAt);
  assert.doesNotMatch(captain + readme, /last refreshed|last updated/i);
  for (const [index, tenths] of roundedLanguageShares(view.languages).entries()) {
    const formatted = (tenths / 10).toFixed(1).replace(/\.0$/, '') + '%';
    assert.ok(captain.includes(' ' + formatted + '</text>'));
    assert.ok(readme.includes(view.languages[index].name + ' ' + formatted));
  }
  assert.equal([...assets.keys()].some(path => path.includes('footer')), false);
});
