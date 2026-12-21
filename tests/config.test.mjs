import assert from 'node:assert/strict';
import { mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  loadPendingSnapshot,
  loadProfile,
  validatePendingSnapshot,
  validateProfile,
} from '../src/config.mjs';

test('loads the checked-in profile and accepts a supplied HTTPS portfolio', async () => {
  const profile = await loadProfile();
  assert.equal(profile.githubUsername, 'Abhiix0');
  assert.equal(profile.displayName, 'Abhinav Sai');
  assert.equal(profile.links.portfolio, 'https://abhiix0.dev');
  assert.equal(profile.bountyMultiplier, 1_000_000);
  assert.deepEqual(profile.technologyCategories.map(({ island }) => island), [
    'East Blue', 'Water 7', 'Enies Lobby', 'Egghead', 'Wano',
  ]);

  profile.links.portfolio = 'https://example.com/portfolio';
  assert.equal(validateProfile(profile), profile);
});

test('rejects missing profile, link, category and technology fields', async () => {
  const profile = await loadProfile();

  for (const field of Object.keys(profile)) {
    const invalid = structuredClone(profile);
    delete invalid[field];
    assert.throws(() => validateProfile(invalid), new RegExp('profile\\.' + field));
  }

  for (const field of Object.keys(profile.links)) {
    const invalid = structuredClone(profile);
    delete invalid.links[field];
    assert.throws(() => validateProfile(invalid), new RegExp('profile\\.links\\.' + field));
  }

  const invalid = structuredClone(profile);
  delete invalid.technologyCategories[0].island;
  assert.throws(() => validateProfile(invalid), /technologyCategories\[0\]\.island/);

  const missingTechnologyName = structuredClone(profile);
  delete missingTechnologyName.technologyCategories[0].technologies[0].name;
  assert.throws(() => validateProfile(missingTechnologyName), /technologies\[0\]\.name/);
});

test('rejects invalid link protocols, relative URLs and non-address email values', async () => {
  const profile = await loadProfile();

  for (const field of ['portfolio', 'repositories', 'linkedin']) {
    for (const value of [null, 'http://example.com', 'javascript:void(0)', 'file:///tmp/a', '//example.com', '/relative']) {
      const invalid = structuredClone(profile);
      invalid.links[field] = value;
      assert.throws(() => validateProfile(invalid), /absolute HTTPS URL/);
    }
  }

  profile.links.email = 'mailto:owner@example.com';
  assert.throws(() => validateProfile(profile), /plain email address/);
});

test('rejects duplicate category IDs and duplicate technology IDs across categories', async () => {
  const profile = await loadProfile();
  const invalid = structuredClone(profile);

  invalid.technologyCategories[1].id = invalid.technologyCategories[0].id;
  assert.throws(() => validateProfile(invalid), /duplicate identifier "east-blue"/);

  const [languages, frontend] = profile.technologyCategories;
  frontend.technologies[0].id = languages.technologies[0].id;
  assert.throws(() => validateProfile(profile), /duplicate identifier "python"/);
});

test('rejects invalid bounty multipliers', async () => {
  const profile = await loadProfile();

  for (const value of [0, -1, 0.5, '1000000', null, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(
      () => validateProfile({ ...profile, bountyMultiplier: value }),
      /positive safe integer/,
    );
  }
});

test('loads the checked-in pending snapshot without statistics', async () => {
  assert.deepEqual(await loadPendingSnapshot(), {
    schemaVersion: 1,
    status: 'pending',
    fetchedAt: null,
    period: null,
    contributions: null,
    repositories: null,
  });
});

test('rejects incompatible, incomplete or populated pending snapshots', async () => {
  const snapshot = await loadPendingSnapshot();

  for (const value of [null, [], {}, { ...snapshot, status: 'ready' }, { ...snapshot, schemaVersion: 2 }]) {
    assert.throws(() => validatePendingSnapshot(value), /GitHub snapshot/);
  }

  for (const field of ['fetchedAt', 'period', 'contributions', 'repositories']) {
    const incomplete = { ...snapshot };
    delete incomplete[field];
    assert.throws(() => validatePendingSnapshot(incomplete), /must be null/);
    assert.throws(() => validatePendingSnapshot({ ...snapshot, [field]: [] }), /must be null/);
  }

  assert.throws(
    () => validatePendingSnapshot({ ...snapshot, totalStars: 0 }),
    /Unexpected pending GitHub snapshot field/,
  );
});

test('rejects malformed snapshot JSON through the file loader', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'grand-line-test-'));
  const file = join(directory, 'github.json');
  t.after(async () => {
    await unlink(file);
    await rmdir(directory);
  });

  await writeFile(file, '{"status":', 'utf8');
  await assert.rejects(() => loadPendingSnapshot(file), { name: 'SyntaxError', message: /Invalid JSON/ });
});
