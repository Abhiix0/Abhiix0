import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadPendingSnapshot, loadProfile } from '../src/config.mjs';
import { composeProfile } from '../src/profile-composition.mjs';
import { renderProfilePreview } from '../src/profile-preview.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';

const root = new URL('../', import.meta.url);
const assetDirectory = new URL('assets/grand-line/', root);
const readmeFile = new URL('README.grand-line.md', root);
const previewFile = new URL('preview/p02.html', root);
const [profile, artwork, snapshot] = await Promise.all([
  loadProfile(), loadArtwork(), loadPendingSnapshot(),
]);

const { assets, readme } = composeProfile(profile, artwork, snapshot);
for (const [path, svg] of assets) {
  const target = new URL(path, assetDirectory);
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, svg, 'utf8');
}

await mkdir(new URL('.', previewFile), { recursive: true });
await writeFile(readmeFile, readme, 'utf8');
await writeFile(previewFile, renderProfilePreview(profile.headline, readme), 'utf8');
console.log(`Rendered ${assets.size} SVGs and ${fileURLToPath(readmeFile)}.`);
console.log(`Open ${fileURLToPath(previewFile)} to review the candidate.`);
