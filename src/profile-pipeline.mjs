import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadProfile, loadSnapshot } from './config.mjs';
import { githubToken, createGithubClient } from './github-client.mjs';
import { collectGithubSnapshot } from './github-data.mjs';
import { validateSnapshot } from './github-snapshot.mjs';
import { composeProfile } from './profile-composition.mjs';
import { renderProfilePreview } from './profile-preview.mjs';
import { recoverPublication, withPublication } from './profile-publication.mjs';
import { loadArtwork } from './renderers/artwork.mjs';

export function generatedFiles(profile, artwork, snapshot) {
  validateSnapshot(snapshot, profile.githubUsername);
  const { assets, readme } = composeProfile(profile, artwork, snapshot);
  const files = new Map([...assets].map(([path, svg]) => ['assets/grand-line/' + path, svg]));
  const references = [...readme.matchAll(/<img src="([^"]+)"/g)].map(([, path]) => path);
  if (references.length !== files.size || references.some((path) => !files.has(path))) {
    throw new Error('Candidate README assets are incomplete.');
  }
  files.set('README.grand-line.md', readme);
  files.set('preview/p02.html', renderProfilePreview(profile.headline, readme));
  return files;
}

export async function refreshProfile({ profile, artwork, request, now, publish }) {
  const snapshot = await collectGithubSnapshot(request, profile.githubUsername, now);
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
  if (!['refresh', 'render', 'check'].includes(command)) throw new Error('Unknown profile command.');

  return withPublication(root, async (publish) => {
    const profile = await loadProfile(join(root, 'config/profile.json'));
    if (command === 'refresh') {
      const token = await githubToken();
      const artwork = await loadArtwork();
      const { snapshot, changed } = await refreshProfile({ profile, artwork, request: createGithubClient({ token }), publish });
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
