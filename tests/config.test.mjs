import assert from 'node:assert/strict';
import { mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { emptySnapshot } from '../src/github-snapshot.mjs';
import {
  loadPendingSnapshot,
  loadProfile,
  validatePendingSnapshot,
  validateProfile,
} from '../src/config.mjs';

test('loads the checked-in profile and accepts a supplied HTTPS portfolio', async () => {
  const profile = await loadProfile();
  profile.links.portfolio = 'https://example.com/portfolio';
  assert.equal(validateProfile(profile), profile);
});

test('rejects missing profile, link, category and technology fields', async () => {
  const profile = await loadProfile();

  const requiredFields = [
    'githubUsername', 'displayName', 'headline', 'tagline', 'biography', 'links',
    'bountyMultiplier', 'technologyCategories',
  ];

  for (const field of requiredFields) {
    const invalid = structuredClone(profile);
    delete invalid[field];
    assert.throws(() => validateProfile(invalid), new RegExp('profile\\.' + field));
  }

  for (const field of ['portfolio', 'repositories', 'linkedin', 'email']) {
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
  const [category] = profile.technologyCategories;
  assert.throws(
    () => validateProfile({ ...profile, technologyCategories: [category, category] }),
    /technologyCategories\[1\]\.id contains duplicate identifier/,
  );

  const secondCategory = {
    ...category,
    id: category.id + '-duplicate-test',
    technologies: [category.technologies[0]],
  };
  assert.throws(
    () => validateProfile({ ...profile, technologyCategories: [category, secondCategory] }),
    /technologyCategories\[1\]\.technologies\[0\]\.id contains duplicate identifier/,
  );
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

test('validates a pending snapshot without statistics', () => {
  assert.deepEqual(validatePendingSnapshot(emptySnapshot), {
    schemaVersion: 1,
    status: 'pending',
    fetchedAt: null,
    period: null,
    contributions: null,
    repositories: null,
  });
});

test('rejects incompatible, incomplete or populated pending snapshots', () => {
  const snapshot = emptySnapshot;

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
