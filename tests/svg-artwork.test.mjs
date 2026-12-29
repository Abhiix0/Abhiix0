import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { artworkImage, webpDataUri } from '../src/renderers/artwork.mjs';
import { escapeXml, layer, svgDocument, svgText } from '../src/renderers/svg.mjs';
import { CANVAS_WIDTH, THEME, TILE_WIDTH, validateTheme } from '../src/renderers/theme.mjs';

const assetRoot = new URL('../assets/grand-line/', import.meta.url);
const artworkRoot = new URL('artwork/', assetRoot);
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

test('preserves the eight canonical Inventor PNGs and verifies six transparent production derivatives', async () => {
  const inventor = new URL('inventor/', artworkRoot);
  const read = path => readFile(new URL(path, inventor));
  const supplied = JSON.parse(await read('source-manifest.json'));
  const pngs = supplied.files.filter(item => item.path.startsWith('artwork/'));
  assert.equal(pngs.length, 8);
  for (const { path, bytes, sha256, width, height } of pngs) {
    const file = await read('source/' + path.split('/').at(-1));
    assert.equal(file.length, bytes);
    assert.equal(createHash('sha256').update(file).digest('hex'), sha256);
    assert.equal(file.readUInt32BE(16), width);
    assert.equal(file.readUInt32BE(20), height);
    assert.equal(file[25], 6);
  }
  const derivatives = JSON.parse(await read('inventory.json'));
  assert.deepEqual(derivatives.map(({ id }) => id), [
    'hero-character','wanted-portrait','wanted-parchment','voyage-ship','ship-flag','wooden-plank',
  ]);
  for (const entry of derivatives) {
    const file = await read(entry.file);
    assert.equal(file.length, entry.bytes, entry.file);
    assert.equal(createHash('sha256').update(file).digest('hex'), entry.sha256, entry.file);
    assert.equal(file.toString('ascii', 12, 16), 'VP8X', entry.file);
    assert.equal((file[20] & 0x10) !== 0, true, entry.file);
    assert.equal(file.readUIntLE(24, 3) + 1, entry.width, entry.file);
    assert.equal(file.readUIntLE(27, 3) + 1, entry.height, entry.file);
  }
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

});
