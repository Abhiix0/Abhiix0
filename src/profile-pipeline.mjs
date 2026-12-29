import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { loadProfile, loadSnapshot } from './config.mjs';
import { githubToken, createGithubClient } from './github-client.mjs';
import { collectGithubSnapshot } from './github-data.mjs';
import { validateSnapshot } from './github-snapshot.mjs';
import { composeProfile } from './profile-composition.mjs';
import { renderProfilePreview } from './profile-preview.mjs';
import { recoverPublication, withPublication } from './profile-publication.mjs';
import { loadArtwork } from './renderers/artwork.mjs';

const validAssetRef = /^assets\/grand-line\/(?:animated|static)\/(?:[a-z\d-]+\/)*[a-z\d-]+\.svg$/;

export function validateReadmeAssets(readme, files) {
  const imgRefs = [...readme.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(([, path]) => path);
  const sourceRefs = [...readme.matchAll(/<source\b[^>]*\bsrcset="([^"]+)"/g)].map(([, path]) => path);
  const allRefs = [...imgRefs, ...sourceRefs];

  if (!imgRefs.length) {
    throw new Error('Profile README must reference generated images.');
  }

  for (const ref of allRefs) {
    if (!validAssetRef.test(ref)) {
      throw new Error(`Unsafe or malformed asset path in README: ${ref}`);
    }
    if (!files.has(ref)) {
      throw new Error(`Missing generated asset referenced by README: ${ref}`);
    }
  }

  const motionPairs = new Set();
  for (const [, block] of readme.matchAll(/<picture>([\s\S]*?)<\/picture>/g)) {
    const img = block.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1];
    const variants = [...block.matchAll(/<source\b[^>]*\bmedia="([^"]+)"[^>]*\bsrcset="([^"]+)"/g)];
    if (!img || variants.length !== 1) {
      throw new Error('Every <picture> element must have one supported source and an image.');
    }
    const [, media, source] = variants[0];
    if (!files.has(source)) {
      throw new Error(`Missing static fallback asset: ${source}`);
    }
    const viewBox = (path) => files.get(path).match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1];
    if (media === '(max-width: 600px)') {
      if (!img.startsWith('assets/grand-line/static/') || source !== img.replace(/\.svg$/, '-narrow.svg') ||
        viewBox(img)?.split(' ').at(2) !== '1000' || viewBox(source)?.split(' ').at(2) !== '1000') {
        throw new Error(`Invalid narrow layout source: ${source}`);
      }
      continue;
    }
    if (media !== '(prefers-reduced-motion: reduce)' || !img.startsWith('assets/grand-line/animated/') ||
        source !== img.replace('/animated/', '/static/')) {
      throw new Error(`Mismatched reduced-motion pair: ${img} and ${source}`);
    }
    if (!viewBox(img) || viewBox(img) !== viewBox(source)) {
      throw new Error(`Reduced-motion viewBox mismatch: ${img} and ${source}`);
    }
    motionPairs.add(img);
  }

  const linkedImages = new Set([...readme.matchAll(/<a href="[^"]+">(?:<picture>\s*<source[^>]+>\s*)?<img\b[^>]*\bsrc="([^"]+)"/g)]
    .map(([, path]) => path));
  for (const ref of imgRefs) {
    if (ref.startsWith('assets/grand-line/animated/') && !motionPairs.has(ref)) {
      throw new Error(`Missing reduced-motion picture for animated asset: ${ref}`);
    }
    if (ref.includes('/navigation/') && !linkedImages.has(ref)) {
      throw new Error(`Missing outer navigation link for image: ${ref}`);
    }
  }

  const referencedSet = new Set(allRefs);
  for (const path of files.keys()) {
    if (!referencedSet.has(path)) {
      throw new Error(`Generated asset is not referenced by profile README: ${path}`);
    }
  }
}

export function generatedFiles(profile, artwork, snapshot) {
  validateSnapshot(snapshot, profile.githubUsername);
  if (profile.publishReadme === true && snapshot.status !== 'ready') {
    throw new Error('Production rendering requires a validated ready snapshot.');
  }
  const { assets, readme, sections } = composeProfile(profile, artwork, snapshot);
  const files = new Map([...assets].map(([path, svg]) => ['assets/grand-line/' + path, svg]));
  validateReadmeAssets(readme, files);
  files.set('README.md', readme);
  files.set('preview/p02.html', renderProfilePreview(profile.headline, readme, sections));
  return files;
}

export function productionManifest(profile, artwork, snapshot) {
  if (profile.publishReadme !== true) {
    throw new Error('Production cutover is disabled in config/profile.json.');
  }
  if (snapshot.status !== 'ready') throw new Error('Production publication requires a validated ready snapshot.');
  return [...generatedFiles(profile, artwork, snapshot).keys(), 'data/github.json'];
}

export function productionDataToken(env = process.env) {
  const token = env.PROFILE_DATA_TOKEN?.trim();
  if (!token) throw new Error('PROFILE_DATA_TOKEN is required for production refresh. Configure the approved data credential.');
  return token;
}

export async function refreshProfile({ profile, artwork, request, now, publish, closedPeriod, previous }) {
  const collected = await collectGithubSnapshot(request, profile.githubUsername, now, { closedPeriod });
  // Keep the published timestamp when the validated data and reporting period are identical.
  const snapshot = previous?.status === 'ready' &&
    isDeepStrictEqual({ ...collected, fetchedAt: previous.fetchedAt }, previous) ? previous : collected;
  const files = generatedFiles(profile, artwork, snapshot);
  // The snapshot is the last replacement. The same journal covers all outputs.
  files.set('data/github.json', JSON.stringify(snapshot, null, 2) + '\n');
  const changed = await publish(files);
  return { snapshot, changed };
}

export async function runProfileCommand(root, command) {
  if (command === 'recover') {
    return await recoverPublication(root) ? 'Interrupted publication recovered.' : 'No interrupted publication found.';
  }
  if (!['refresh', 'refresh-production', 'render', 'check'].includes(command)) throw new Error('Unknown profile command.');

  return withPublication(root, async (publish) => {
    const profile = await loadProfile(join(root, 'config/profile.json'));
    if (command === 'refresh' || command === 'refresh-production') {
      const production = profile.publishReadme === true || command === 'refresh-production';
      if (production && profile.publishReadme !== true) {
        throw new Error('Production cutover is disabled in config/profile.json.');
      }
      const token = production || process.env.PROFILE_DATA_TOKEN !== undefined ? productionDataToken() : await githubToken();
      const [artwork, previous] = await Promise.all([
        loadArtwork(), loadSnapshot(profile.githubUsername, join(root, 'data/github.json')),
      ]);
      const { snapshot, changed } = await refreshProfile({
        profile, artwork, previous, closedPeriod: true, request: createGithubClient({ token }), publish,
      });
      const metric = snapshot.metrics;
      return `Refreshed ${snapshot.username} for ${snapshot.period.startDate} through ${snapshot.period.endDate} UTC. ${metric.totalContributions} contributions, ${metric.repositoryCount} public source repositories, ${metric.stars} stars. Updated ${changed} files.`;
    }

    const [artwork, snapshot] = await Promise.all([
      loadArtwork(), loadSnapshot(profile.githubUsername, join(root, 'data/github.json')),
    ]);
    const files = generatedFiles(profile, artwork, snapshot);
    if (command === 'render') {
      const changed = await publish(files);
      return `Rendered the ${snapshot.status} snapshot offline. Updated ${changed} files. Open preview/p02.html.`;
    }

    const stale = [];
    for (const [path, content] of files) {
      const actual = await readFile(join(root, path), 'utf8').catch((error) => {
        if (error.code === 'ENOENT') return '';
        throw error;
      });
      if (actual.replaceAll('\r\n', '\n') !== content) stale.push(path);
    }
    if (stale.length) throw new Error('Generated files are stale. Run npm run render. Files: ' + stale.join(', '));
    return `Verified ${files.size} generated files against the ${snapshot.status} snapshot.`;
  });
}
