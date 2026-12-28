import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProfile, loadSnapshot } from '../src/config.mjs';
import { composeProfile } from '../src/profile-composition.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import { renderWanted } from '../src/renderers/panels.mjs';
import { contributionIntensity, roundedLanguageShares, summarizeSnapshot } from '../src/snapshot-view.mjs';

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
  assert.match(poster, />DEAD OR ALIVE</);
  assert.match(poster, />ABHINAV SAI</);
  assert.match(poster, /data-motion="wanted-stamp"/);
  assert.match(poster, /Fictional contribution-based bounty/);
  assert.doesNotMatch(poster, />[^<]*(?:BOUNTY|Fictional profile score)[^<]*<\/text>/);
  for (const [amount, expected] of [[0n, '฿ 0'], [null, 'Pending GitHub data'],
    [9_007_199_254_740_991_000_000n, '฿ 9,007,199,254,740,991,000,000']]) {
    const output = renderWanted(profile, artwork, amount);
    assert.ok(output.includes('>' + expected + '</text>'));
    const textTag = [...output.matchAll(/<text ([^>]+)>([^<]+)<\/text>/g)].find(([, , value]) => value === expected);
    assert.match(textTag[1], /text-anchor="middle" x="570"/);
  }
});

test('the clipped voyage preserves each validated day, position and intensity across variants', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets } = composeProfile(profile, artwork, snapshot);
  const { calendar } = summarizeSnapshot(snapshot);
  const colors = ['#203E53', '#345D72', '#467F91', '#72B8BA', '#B5DDD5'];
  const columns = calendar.days.at(-1).column + 1;
  const rows = calendar.days.map(({ date, count, column, row }) => [
    (84 + column * 868 / columns).toFixed(3), String(105 + row * 21),
    colors[contributionIntensity(count)], date, String(count),
  ]);
  for (const mode of ['animated', 'static']) {
    const svg = assets.get(mode + '/contribution-log.svg');
    const cells = [...svg.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="[^"]+" height="18.3" rx="3" fill-opacity="0.91" fill="([^"]+)"><title>(\d{4}-\d{2}-\d{2}): (\d+)<\/title>/g)];
    assert.equal(cells.length, 365);
    assert.deepEqual(cells.map((match) => match.slice(1)), rows);
    assert.match(svg, /data-layer="voyage"><g clip-path="url\(#voyage-ocean-clip\)"/);
    assert.match(svg, /class="voyage-rest"/);
    assert.equal(svg.includes('data-motion="voyage-travel"'), mode === 'animated');
    assert.equal(svg.includes('voyage-emblem'), mode === 'animated');
    if (mode === 'animated') {
      assert.match(svg, /@supports \(offset-path:[\s\S]+\.voyage-discovery[^}]+animation/);
      assert.match(svg, /data-layer="underwater"[\s\S]+data-layer="calendar"/);
    } else {
      assert.doesNotMatch(svg, /voyage-shadow|voyage-discovery|voyage-needle/);
    }
    assert.match(svg, />Less<\/text>[\s\S]*>More<\/text>/);
  }
});

test('every curated technology has a unique, locally embedded icon and an accessible label', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets, readme } = composeProfile(profile, artwork, snapshot);
  const stack = assets.get('animated/grand-line-map.svg');
  assert.deepEqual(profile.technologyCategories.map(({ domain, technologies }) =>
    [domain, technologies.map(({ name }) => name).join('|')]), approved);
  const ids = profile.technologyCategories.flatMap(({ technologies }) => technologies.map(({ id }) => id));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...stack.matchAll(/data-tech-icon="([^"]+)"/g)].map(([, id]) => id), ids);
  assert.doesNotMatch(readme + stack, /East Blue|Water 7|Enies Lobby|Egghead|Wano/);
  for (const [, names] of approved) {
    for (const name of names.split('|')) {
      assert.ok(stack.includes('>' + name + '</text>'), name);
      assert.ok(readme.includes(name), name);
    }
  }
});

test('Captain’s Log uses the validated byte percentages and the footer uses the approved closing line', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets, readme } = composeProfile(profile, artwork, snapshot);
  const captain = assets.get('static/captains-log.svg');
  const view = summarizeSnapshot(snapshot);
  assert.ok(view.fetchedAt);
  assert.doesNotMatch(captain + readme, /last refreshed|last updated/i);
  for (const [index, tenths] of roundedLanguageShares(view.languages).entries()) {
    const formatted = (tenths / 10).toFixed(1).replace(/\.0$/, '') + '%';
    assert.ok(captain.includes('>' + formatted + '</text>'));
    assert.ok(readme.includes(view.languages[index].name + ' ' + formatted));
  }
  const footer = assets.get('animated/footer.svg');
  assert.match(footer, />The journey continues\.<\/text>/);
  assert.doesNotMatch(footer + readme, /treasure is still out there/i);
});
