import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { publishVoyage } from '../scripts/publish-voyage.mjs';

test('production publisher sends only verified paths and rejects unexpected changes and stale branches', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'voyage-publish-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const remote = join(directory, 'origin.git');
  const git = (root, ...args) => execFileSync('git', ['-c', 'core.autocrlf=false',
    '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', ...args],
  { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

  git(directory, 'init', '--bare', '-b', 'main', remote);
  git(directory, 'clone', remote, 'first');
  const first = join(directory, 'first');
  await writeFile(join(first, 'README.md'), 'previous\n');
  git(first, 'add', 'README.md');
  git(first, 'commit', '-m', 'fixture seed');
  git(first, 'push', 'origin', 'main');
  const base = git(first, 'rev-parse', 'HEAD');
  assert.deepEqual(publishVoyage(first, base, ['README.md']), { changed: 0, commit: null });
  assert.throws(() => publishVoyage(first, '0'.repeat(40), ['README.md']), /differs/);

  git(directory, 'clone', remote, 'other');
  const other = join(directory, 'other');
  await writeFile(join(first, 'README.md'), 'generated\n');
  await writeFile(join(first, 'unexpected.txt'), 'fixture\n');
  assert.throws(() => publishVoyage(first, base, ['README.md']), /Unexpected working-tree/);
  assert.equal(git(remote, 'rev-parse', 'main'), base);
  await unlink(join(first, 'unexpected.txt'));

  const result = publishVoyage(first, base, ['README.md']);
  assert.equal(result.changed, 1);
  assert.equal(git(remote, 'rev-parse', 'main'), result.commit);
  assert.equal(git(remote, 'show', 'main:README.md'), 'generated');
  await writeFile(join(other, 'README.md'), 'stale\n');
  assert.throws(() => publishVoyage(other, base, ['README.md']), /branch advanced/);
  assert.equal(git(remote, 'rev-parse', 'main'), result.commit);
});
