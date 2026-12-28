import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { loadProfile } from '../src/config.mjs';
import { emptySnapshot } from '../src/github-snapshot.mjs';
import { artworkImage, loadArtwork, webpDataUri } from '../src/renderers/artwork.mjs';
import { renderPrototypes } from '../src/renderers/p01.mjs';
import { escapeXml, layer, svgDocument, svgText } from '../src/renderers/svg.mjs';
import { CANVAS_WIDTH, THEME, TILE_WIDTH, validateTheme } from '../src/renderers/theme.mjs';

const assetRoot = new URL('../assets/grand-line/', import.meta.url);
const artworkRoot = new URL('artwork/', assetRoot);
const renderInputs = Promise.all([loadProfile(), loadArtwork(), emptySnapshot]);

async function render() {
  return renderPrototypes(...await renderInputs);
}

test('escapes XML text, attributes and invalid code points', () => {
  assert.equal(escapeXml(`<&>"'`), '&lt;&amp;&gt;&quot;&apos;');
  assert.equal(escapeXml('north\u0000south\uD800'), 'north\uFFFDsouth\uFFFD');
  assert.equal(svgText('<title>', { 'aria-label': 'North "Quay"' }),
    '<text aria-label="North &quot;Quay&quot;">&lt;title&gt;</text>');
});

test('generates the standard SVG canvas and references accessible metadata', () => {
  const options = {
    id: 'review', title: 'Navy & Gold', description: 'A <chart>', height: 300,
    layers: [layer('decoration', '<path d="M0 0L20 20"/>')],
  };
  const document = svgDocument(options);

  assert.equal(CANVAS_WIDTH, 1000);
  assert.equal(TILE_WIDTH, 500);
  assert.match(document, /viewBox="0 0 1000 300"/);
  assert.match(document, /role="img" aria-labelledby="review-title" aria-describedby="review-description"/);
  assert.match(document, /<title id="review-title">Navy &amp; Gold<\/title>/);
  assert.match(document, /<desc id="review-description">A &lt;chart&gt;<\/desc>/);
  assert.match(document, /data-layer="decoration"/);
  assert.throws(() => svgDocument({ ...options, description: ' ' }), /accessible title and description/);
  assert.throws(() => svgDocument({ ...options, height: 0 }), /positive integers/);
  assert.throws(() => svgDocument({ ...options, id: 'bad"id' }), /lowercase document ID/);
});

test('validates the palette and self-contained typography tokens', () => {
  assert.equal(validateTheme(THEME), THEME);
  const invalidColor = structuredClone(THEME);
  invalidColor.colors.ocean = 'url(https://example.test/texture)';
  assert.throws(() => validateTheme(invalidColor), /Invalid color token: ocean/);

  const invalidFont = structuredClone(THEME);
  delete invalidFont.fonts.heading;
  assert.throws(() => validateTheme(invalidFont), /Invalid font token: heading/);
});

test('preserves all seven original PNG files and the original and compact inventoried WebP exports', async () => {
  const inventory = JSON.parse(await readFile(new URL('optimized/inventory.json', artworkRoot), 'utf8'));
  assert.equal(inventory.length, 7);
  assert.equal(inventory.flatMap(({ exports }) => exports).length, 20);

  for (const record of inventory) {
    const original = await readFile(new URL(record.file, artworkRoot));
    assert.equal(original.toString('hex', 0, 8), '89504e470d0a1a0a', record.file);
    assert.equal(original.readUInt32BE(16), record.width, record.file);
    assert.equal(original.readUInt32BE(20), record.height, record.file);
    assert.equal(original[25] === 6, record.alpha, record.file);

    for (const entry of [record, ...record.exports]) {
      const bytes = entry === record ? original : await readFile(new URL(entry.file, artworkRoot));
      assert.equal(bytes.length, entry.bytes, entry.file);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, entry.file);

      if (entry !== record) {
        assert.ok(entry.bytes < record.bytes, entry.file);
        assert.equal(entry.alpha, record.alpha, entry.file);
        const hasAlpha = bytes.toString('ascii', 12, 16) === 'VP8X' && (bytes[20] & 0x10) !== 0;
        assert.equal(hasAlpha, entry.alpha, entry.file);
      }
    }
  }
});

test('embeds exact WebP bytes and rejects external or non-WebP artwork', async () => {
  const expected = await readFile(new URL('optimized/hero.webp', artworkRoot));
  const dataUri = webpDataUri(expected);
  assert.deepEqual(Buffer.from(dataUri.split(',')[1], 'base64'), expected);
  assert.match(artworkImage(dataUri, { width: 1000, height: 333.333 }), /<image [^>]*preserveAspectRatio="xMidYMid meet" href="data:image\/webp;base64,/);
  assert.throws(() => webpDataUri(Buffer.from('wrong file')), /WebP image data/);
  assert.throws(() => artworkImage('https://example.test/source.webp', { width: 1, height: 1 }), /embedded WebP data URI/);

  const [, artwork] = await renderInputs;
  const assets = await render();
  const artworkBySection = new Map([
    ['static/p01/hero.svg', [artwork.hero]],
    ['static/p01/wanted.svg', [artwork.parchment, artwork.portrait]],
    ['static/p01/ship-and-ocean.svg', [artwork.ocean, artwork.ship]],
    ['static/p01/footer.svg', [artwork.sunset]],
  ]);
  for (const id of ['east-blue', 'water-7', 'enies-lobby', 'egghead', 'wano']) {
    artworkBySection.set(`static/p01/islands/${id}.svg`, [artwork[id]]);
  }

  for (const [path, svg] of assets) {
    const images = [...svg.matchAll(/<image [^>]+href="([^"]+)"/g)].map(([, uri]) => uri);
    assert.deepEqual(images, artworkBySection.get(path) ?? [], path);
  }
});

test('renders the same thirteen independent SVGs on disk and in memory', async () => {
  const assets = await render();
  assert.equal(assets.size, 13);
  assert.deepEqual(await render(), assets);

  for (const [path, svg] of assets) {
    const checkedIn = await readFile(new URL(path, assetRoot), 'utf8');
    assert.equal(checkedIn.replaceAll('\r\n', '\n'), svg, `Regenerate ${path} with npm run render:p01`);
  }

  const poster = assets.get('static/p01/wanted.svg');
  assert.match(poster, /data-layer="bounty"[\s\S]*BOUNTY PENDING/);
  const [profile, artwork, snapshot] = await renderInputs;
  const withoutBiography = renderPrototypes({ ...profile, biography: undefined }, artwork, snapshot);
  assert.doesNotMatch(withoutBiography.get('static/p01/wanted.svg'), /undefined/);
  assert.match(assets.get('static/p01/ship-and-ocean.svg'), /data-layer="ocean"[\s\S]+data-layer="ship"/);
});

test('keeps every prototype accessible, static and self-contained', async () => {
  for (const [path, svg] of await render()) {
    const title = svg.match(/aria-labelledby="([^"]+)"/)?.[1];
    const description = svg.match(/aria-describedby="([^"]+)"/)?.[1];
    assert.ok(title && svg.includes(`<title id="${title}">`), path);
    assert.ok(description && svg.includes(`<desc id="${description}">`), path);
    assert.doesNotMatch(svg, /<\s*(?:script|foreignObject|iframe|object|embed|animate\w*|set)\b|<!DOCTYPE|<!ENTITY|\son[a-z]+\s*=/i, path);
    assert.doesNotMatch(svg, /(?:javascript:|@import|@font-face)/i, path);

    const markup = svg.replace(' xmlns="http://www.w3.org/2000/svg"', '');
    assert.doesNotMatch(markup, /https?:\/\/|(?:^|\s)(?:href|src)="(?:\/\/|[^#d])/i, path);

    for (const [, reference] of svg.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      assert.match(reference, /^(?:#[a-z\d-]+|data:image\/webp;base64,[a-z\d+/]+=*)$/i, path);
    }

    for (const [, fragment] of svg.matchAll(/url\(([^)]+)\)/g)) {
      assert.match(fragment, /^#[a-z\d-]+$/i, path);
      assert.ok(svg.includes(`id="${fragment.slice(1)}"`), `${path}: ${fragment}`);
    }
  }
});
