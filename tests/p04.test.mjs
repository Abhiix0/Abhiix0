import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProfile, loadSnapshot } from '../src/config.mjs';
import { composeProfile } from '../src/profile-composition.mjs';
import { generatedFiles, validateReadmeAssets } from '../src/profile-pipeline.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import { abhiix0Emblem } from '../src/renderers/emblem.mjs';
import { MOTION_TOKENS, keyframes, motionStyle, pivotLayer } from '../src/renderers/motion.mjs';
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

  const pivot = pivotLayer('rock', 100, 200, '<rect width="10" height="10"/>');
  assert.match(pivot, /transform="translate\(100 200\)"/);
  assert.match(pivot, /transform="translate\(-100 -200\)"/);

  assert.throws(() => svgDocument({
    id: 'bad-style', title: 'T', description: 'D', height: 100,
    style: ']]></style><script>alert(1)</script>', layers: [layer('a', '')],
  }), /disallowed constructs/);
});

test('animated and static variants preserve identical dimensions, data, and accessibility', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const { assets } = composeProfile(profile, artwork, snapshot);
  const animatedSections = ['hero', 'wanted', 'contribution-log', 'grand-line-map', 'captains-log', 'footer'];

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
    assert.doesNotMatch(stat, /<style>/, `${name} static variant should not embed motion <style>`);
  }

  // Contribution calendar & voyage integrity
  const animLog = assets.get('animated/contribution-log.svg');
  const statLog = assets.get('static/contribution-log.svg');
  assert.equal([...animLog.matchAll(/<title>\d{4}-\d{2}-\d{2}:/g)].length, 365);
  assert.equal([...statLog.matchAll(/<title>\d{4}-\d{2}-\d{2}:/g)].length, 365);
  assert.match(animLog, /id="voyage-ocean-clip"/);
  assert.match(animLog, /data-motion="voyage-travel"/);
  assert.match(animLog, /data-motion="voyage-rock"/);
  assert.match(animLog, /data-motion="voyage-wake"/);

  // Language bar integrity
  const animCap = assets.get('animated/captains-log.svg');
  const statCap = assets.get('static/captains-log.svg');
  const animLangs = [...animCap.matchAll(/data-language="([^"]+)"/g)].map(([, l]) => l);
  const statLangs = [...statCap.matchAll(/data-language="([^"]+)"/g)].map(([, l]) => l);
  assert.deepEqual(animLangs, statLangs);

  // Original ABHIIX0 emblem present in wanted poster & map
  assert.match(assets.get('animated/wanted.svg'), /data-emblem="abhiix0"/);
  assert.match(assets.get('animated/grand-line-map.svg'), /data-emblem="abhiix0"/);
  assert.match(abhiix0Emblem(0, 0, 1), /data-emblem="abhiix0"/);

  // Motion tokens within expected ranges
  assert.equal(MOTION_TOKENS.shipVoyage, '24s');
  assert.equal(MOTION_TOKENS.wantedStamp, '1.2s');
  assert.equal(MOTION_TOKENS.languageReveal, '1.25s');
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
  wrongDimensions.set(heroFallback, wrongDimensions.get(heroFallback).replace('viewBox="0 0 1000 334"', 'viewBox="0 0 1000 333"'));
  assert.throws(() => validateReadmeAssets(readme, wrongDimensions), /Reduced-motion viewBox mismatch/);

  // Unsafe path fails
  const unsafeReadme = readme.replace('assets/grand-line/animated/hero.svg', '../secrets.svg');
  assert.throws(() => validateReadmeAssets(unsafeReadme, svgFiles), /Unsafe or malformed asset path/);

  // Unreferenced generated file fails
  const extraFile = new Map(svgFiles);
  extraFile.set('assets/grand-line/static/orphan.svg', '<svg/>');
  assert.throws(() => validateReadmeAssets(readme, extraFile), /not referenced/);
});

test('generates only the canonical profile README and no obsolete phase SVGs', async () => {
  const [profile, artwork, snapshot] = await inputs;
  const files = generatedFiles(profile, artwork, snapshot);
  assert.deepEqual([...files.keys()].filter(path => /^README.*\.md$/.test(path)), ['README.md']);
  assert.equal([...files.keys()].filter(path => path.endsWith('.svg')).length, 16);
  assert.ok([...files.keys()].every(path => !/\/static\/(?:p01|p03)\//.test(path)));
});
