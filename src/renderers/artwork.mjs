import { readFile } from 'node:fs/promises';
import { svgAttributes } from './svg.mjs';

const artworkRoot = new URL('../../assets/grand-line/artwork/', import.meta.url);
const inventoryFile = new URL('optimized/inventory.json', artworkRoot);

export function webpDataUri(buffer) {
  if (
    !Buffer.isBuffer(buffer) || buffer.length < 20 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    throw new TypeError('Embedded artwork must be WebP image data');
  }

  return `data:image/webp;base64,${buffer.toString('base64')}`;
}

export async function loadArtwork() {
  const sources = JSON.parse(await readFile(inventoryFile, 'utf8'));
  const entries = sources.flatMap((source) => source.exports);
  const assets = await Promise.all(entries.map(async ({ id, file }) => {
    const bytes = await readFile(new URL(file, artworkRoot));
    return [id, webpDataUri(bytes)];
  }));

  return Object.fromEntries(assets);
}

export function artworkImage(dataUri, { x = 0, y = 0, width, height, aspect = 'xMidYMid meet' }) {
  if (typeof dataUri !== 'string' || !dataUri.startsWith('data:image/webp;base64,')) {
    throw new TypeError('Artwork must use an embedded WebP data URI');
  }

  return `<image ${svgAttributes({
    x, y, width, height, preserveAspectRatio: aspect, href: dataUri,
  })}/>`;
}
