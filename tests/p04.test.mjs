import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProfile, loadSnapshot } from '../src/config.mjs';
import { composeProfile } from '../src/profile-composition.mjs';
import { generatedFiles, validateReadmeAssets } from '../src/profile-pipeline.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import { MOTION_TOKENS, keyframes, motionStyle } from '../src/renderers/motion.mjs';
import { layer, svgDocument } from '../src/renderers/svg.mjs';

const inputs = Promise.all([
  loadProfile(),
  loadArtwork(),
  loadProfile().then((p) => loadSnapshot(p.githubUsername)),
]);

test('motion primitives validate keyframes, styles, and SVG style security', () => {
  assert.throws(() => keyframes('BadName', {}), /Invalid keyframe name/);
  const css = motionStyle({
    animated: true,
    keyframesCss: keyframes('test-move', { '0%': { opacity: '0.5' }, '100%': { opacity: '1' } }),
    rulesCss: '.test-move { animation: test-move 2s linear infinite; }',
    reducedRulesCss: '.test-move { opacity: 1 !important; }',
  });
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.equal(motionStyle({ animated: false, keyframesCss: 'ignored' }), '');

  assert.throws(() => svgDocument({
    id: 'bad-style', title: 'T', description: 'D', height: 100,
    style: ']]></style><script>alert(1)</script>', layers: [layer('a', '')],
  }), /disallowed constructs/);
});

test('animated and static variants preserve identical dimensions, data, and accessibility', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets } = composeProfile(profile, artwork, snapshot);
  const animatedSections = ['hero', 'wanted', 'contribution-log', 'navigation/email'];

  for (const name of animatedSections) {
    const anim = assets.get(`animated/${name}.svg`);
    const stat = assets.get(`static/${name}.svg`);
    assert.ok(anim && stat, name);

    const animBox = anim.match(/viewBox="([^"]+)"/)?.[1];
    const statBox = stat.match(/viewBox="([^"]+)"/)?.[1];
    assert.equal(animBox, statBox, `${name} viewBox mismatch`);

    const animTitle = anim.match(/<title[^>]*>([^<]+)<\/title>/)?.[1];
    const statTitle = stat.match(/<title[^>]*>([^<]+)<\/title>/)?.[1];
    assert.equal(animTitle, statTitle, `${name} title mismatch`);

    const animDesc = anim.match(/<desc[^>]*>([^<]+)<\/desc>/)?.[1];
    const statDesc = stat.match(/<desc[^>]*>([^<]+)<\/desc>/)?.[1];
    assert.equal(animDesc, statDesc, `${name} description mismatch`);

    assert.match(anim, /@media \(prefers-reduced-motion: reduce\)/, `${name} missing reduced-motion CSS`);
    assert.match(anim, /@media \(prefers-reduced-motion: no-preference\)/, `${name} missing no-preference CSS`);
    assert.doesNotMatch(stat, /animation:|@keyframes/, `${name} static variant should not embed motion <style>`);
  }

  // Contribution calendar & voyage integrity
  const animLog = assets.get('animated/contribution-log.svg');
  const statLog = assets.get('static/contribution-log.svg');
  assert.equal([...animLog.matchAll(/<title>\d{4}-\d{2}-\d{2}:/g)].length, 365);
  assert.equal([...statLog.matchAll(/<title>\d{4}-\d{2}-\d{2}:/g)].length, 365);
  assert.match(animLog, /id="voyage-ocean-clip"/);
  assert.match(animLog, /data-motion="voyage-travel"/);
  assert.match(animLog, /class="voyage-rock"/);
  assert.match(animLog, /class="voyage-wake"/);
  assert.match(animLog, /animation:flag-sail/);
  assert.equal(MOTION_TOKENS.shipVoyage, '28s');
  const wanted = assets.get('animated/wanted.svg');
  assert.match(wanted, /animation:paper-feed 12s ease-in-out infinite/);
  assert.match(wanted, /18%,84% \{transform:translateX\(0\)\}/);
  assert.match(wanted, /clipPath id="paper-feed"[\s\S]+class="paper-opening" clip-path="url\(#paper-feed\)"[\s\S]+class="paper-curl"/);
  const staticWanted = assets.get('static/wanted.svg');
  assert.doesNotMatch(staticWanted, /paper-feed|paper-curl/);
  for (const text of staticWanted.matchAll(/<text[^>]*>([^<]+)<\/text>/g)) assert.ok(wanted.includes(text[0]));
  assert.doesNotMatch(assets.get('static/statistics.svg'), /animation:|@keyframes/);
});

test('validateReadmeAssets detects missing static fallbacks, unsafe paths, and unreferenced files', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const files = generatedFiles(profile, artwork, snapshot);
  const readme = files.get('README.md');
  const svgFiles = new Map([...files].filter(([k]) => k.endsWith('.svg')));

  // Valid case passes (including intentional duplicate references)
  validateReadmeAssets(readme, svgFiles);

  // Missing static fallback fails
  const withoutStaticHero = new Map(svgFiles);
  withoutStaticHero.delete('assets/grand-line/static/hero.svg');
  assert.throws(() => validateReadmeAssets(readme, withoutStaticHero), /Missing generated asset/);

  // Picture missing <source> fails
  const brokenPicture = readme.replace(/<source[^>]+static\/hero\.svg">\s*/, '');
  assert.throws(() => validateReadmeAssets(brokenPicture, svgFiles), /Every <picture> element/);

  const wrongFallback = readme.replace('static/hero.svg', 'static/wanted.svg');
  assert.throws(() => validateReadmeAssets(wrongFallback, svgFiles), /Mismatched reduced-motion pair/);

  const wrongDimensions = new Map(svgFiles);
  const heroFallback = 'assets/grand-line/static/hero.svg';
  wrongDimensions.set(heroFallback, wrongDimensions.get(heroFallback).replace('viewBox="0 0 1000 346"', 'viewBox="0 0 1000 345"'));
  assert.throws(() => validateReadmeAssets(readme, wrongDimensions), /Reduced-motion viewBox mismatch/);

  // Unsafe path fails
  const unsafeReadme = readme.replace('assets/grand-line/animated/hero.svg', '../secrets.svg');
  assert.throws(() => validateReadmeAssets(unsafeReadme, svgFiles), /Unsafe or malformed asset path/);

  assert.throws(() => validateReadmeAssets(readme.replace('arsenal-narrow.svg','statistics.svg'), svgFiles), /Invalid narrow layout/);
  assert.throws(() => validateReadmeAssets(readme.replace(/<a href="mailto:[^"]+">(<picture>[^\n]+<\/picture>)<\/a>/, '$1'), svgFiles),
    /Missing outer navigation link/);
  assert.throws(() => validateReadmeAssets(readme.replace(/<picture><source[^>]+static\/navigation\/email\.svg">(<img[^>]+>)<\/picture>/, '$1'), svgFiles),
    /Missing reduced-motion picture/);

  // Unreferenced generated file fails
  const extraFile = new Map(svgFiles);
  extraFile.set('assets/grand-line/static/orphan.svg', '<svg/>');
  assert.throws(() => validateReadmeAssets(readme, extraFile), /not referenced/);
});

test('generates only the canonical profile README and no obsolete phase SVGs', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const files = generatedFiles(profile, artwork, snapshot);
  assert.deepEqual([...files.keys()].filter(path => /^README.*\.md$/.test(path)), ['README.md']);
  assert.equal([...files.keys()].filter(path => path.endsWith('.svg')).length, 14);
  assert.ok([...files.keys()].every(path => !/\/static\/(?:p01|p02|p03)\//.test(path)));
});

test('opaque canvas and navigation halves agree at every card boundary', async () => {
  const { assets, sections } = composeProfile(...await inputs);
  for (const [path, svg] of assets) {
    const [, width, height] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    const offset = /\/(?:repositories|email)\.svg$/.test(path) ? 500 : 0;
    assert.ok(svg.includes(`data-backdrop="profile" width="${width}" height="${height}"`), path);
    assert.match(svg, new RegExp(`id="profile-backdrop" gradientUnits="userSpaceOnUse" x1="${-offset}" y1="0" x2="${1000 - offset}" y2="0"`), path);
    const gradient = svg.match(/<linearGradient id="profile-backdrop".*?<\/linearGradient>/)?.[0];
    assert.match(gradient, /offset="0%" stop-color="#192B3F" stop-opacity="1".*offset="100%" stop-color="#10151D" stop-opacity="1"/, path);
  }
  for (const [left, right] of sections.find(section => section.id === 'socials').rows) {
    assert.deepEqual([left.width, left.height], [right.width, right.height]);
  }
});

test('Email hinges about the left bolt and contains the complete downward swing', async () => {
  const svg = composeProfile(...await inputs).assets.get('animated/navigation/email.svg');
  const [, width, height] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
  const [, cx, cy] = svg.match(/translate\((\d+) (\d+)\)" data-pivot="left-bolt"/).map(Number);
  assert.deepEqual([cx, cy], [34, 48]);
  assert.match(svg, /class="plank-hinge"[\s\S]+>Email<\/text>[\s\S]+class="loose-bolt"/);
  assert.match(svg, /animation:plank-hinge 14s ease-in-out infinite/);
  assert.match(svg, /animation:loose-bolt 14s ease-in-out infinite/);
  const [, maxAngle] = svg.match(/59% \{transform:rotate\((\d+)deg\)\}/).map(Number);
  assert.ok(maxAngle >= 8 && maxAngle <= 12);
  for (let angle = 0; angle <= maxAngle; angle += .25) {
    const a = angle * Math.PI / 180;
    for (const x of [6, 494]) for (const y of [6, 90]) {
      const projectedX = cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a);
      const projectedY = cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a);
      assert.ok(projectedX >= -1 && projectedX <= width && projectedY >= 0 && projectedY <= height);
    }
  }
});
