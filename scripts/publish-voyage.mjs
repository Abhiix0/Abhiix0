import { execFileSync } from 'node:child_process';
import { appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { loadProfile, loadSnapshot } from '../src/config.mjs';
import { productionManifest, runProfileCommand } from '../src/profile-pipeline.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';

const branch = 'refs/heads/main';

export function publishVoyage(root, base, paths) {
  const git = (args, failure) => {
    try {
      return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } catch {
      throw new Error(failure ?? 'Git could not verify the publication checkout.');
    }
  };
  if (!/^[a-f0-9]{40}$/.test(base) || git(['rev-parse', 'HEAD']).trim() !== base) {
    throw new Error('The publication checkout differs from the triggering commit.');
  }

  const allowed = new Set(paths);
  const changed = git(['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames'])
    .split('\0').filter(Boolean).map((entry) => {
      const path = entry.slice(3);
      if (entry.slice(0, 3) !== ' M ' || !allowed.has(path)) {
        throw new Error('Unexpected working-tree change. Review git status before retrying publication.');
      }
      return path;
    });
  if (!changed.length) return { changed: 0, commit: null };
  const current = git(['ls-remote', '--exit-code', 'origin', branch],
    'Could not read the current production ref. Check remote access and rerun.').split(/\s+/)[0];
  if (current !== base) throw new Error('The production branch advanced. Rerun from its current revision.');

  git(['add', '--', ...changed], 'Could not stage the verified generated changes.');
  git(['diff', '--cached', '--check'], 'Generated changes contain whitespace errors.');
  git(['-c', 'user.name=github-actions[bot]',
    '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit', '-m', 'chore(profile): refresh grand voyage data'], 'Could not commit the generated snapshot.');
  const commit = git(['rev-parse', 'HEAD']).trim();
  git(['push', 'origin', 'HEAD:' + branch],
    'GitHub rejected the normal push. Check branch rules, workflow write permission and intervening commits.');
  return { changed: changed.length, commit };
}

async function main() {
  const env = process.env;
  if (env.GITHUB_ACTIONS !== 'true' || env.GITHUB_REPOSITORY !== 'Abhiix0/Abhiix0' || env.GITHUB_REF !== branch) {
    throw new Error('The production publisher is restricted to the authorized GitHub Actions main-branch job.');
  }
  const root = fileURLToPath(new URL('../', import.meta.url));
  const profile = await loadProfile(join(root, 'config/profile.json'));
  const snapshot = await loadSnapshot(profile.githubUsername, join(root, 'data/github.json'));
  const paths = productionManifest(profile, await loadArtwork(), snapshot);
  await runProfileCommand(root, 'check');
  const result = publishVoyage(root, env.GITHUB_SHA, paths);
  const { period, fetchedAt, metrics } = snapshot;
  const summary = [
    '### Grand Voyage refresh',
    '',
    result.commit ? 'Verified and published.' : 'Verified. The generated publication is identical.',
    '',
    '- Reporting period: ' + period.startDate + ' through ' + period.endDate + ' UTC',
    '- Successful refresh: ' + fetchedAt,
    '- Contributions: ' + metrics.totalContributions,
    '- Public source repositories: ' + metrics.repositoryCount,
    '- Stars: ' + metrics.stars,
    '- Changed generated files: ' + result.changed,
    '- Publication commit: ' + (result.commit ?? 'No commit required'),
  ].join('\n') + '\n';
  if (env.GITHUB_STEP_SUMMARY) await appendFile(env.GITHUB_STEP_SUMMARY, summary);
  console.log(result.commit ? 'Published ' + result.commit : 'Generated publication is unchanged.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
