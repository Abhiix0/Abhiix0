import { readFile } from 'node:fs/promises';
import { validateSnapshot } from './github-snapshot.mjs';

const profileFile = new URL('../config/profile.json', import.meta.url);
const snapshotFile = new URL('../data/github.json', import.meta.url);
const githubUsername = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const identifier = /^[a-z\d]+(?:-[a-z\d]+)*$/;
const emailAddress = /^[a-z\d!#$%&'*+/=?^_{|}~-]+(?:\.[a-z\d!#$%&'*+/=?^_{|}~-]+)*@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i;
const pendingFields = ['fetchedAt', 'period', 'contributions', 'repositories'];

function requireObject(value, path) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError(path + ' must be an object');
  }
}

function requireText(value, path) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(path + ' must be a non-empty string');
  }
}

function requireList(value, path) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new TypeError(path + ' must be a non-empty array');
  }
}

function requireHttpsUrl(value, path) {
  const url = typeof value === 'string' && URL.parse(value);
  if (
    !url || url.protocol !== 'https:' || !/^https:\/\//i.test(value) ||
    /\s/.test(value) || url.username || url.password
  ) {
    throw new TypeError(path + ' must be an absolute HTTPS URL without credentials');
  }
}

function requireUniqueId(value, seen, path) {
  if (typeof value !== 'string' || !identifier.test(value)) {
    throw new TypeError(path + ' must be a lowercase, hyphen-separated identifier');
  }

  if (seen.has(value)) {
    throw new TypeError(path + ' contains duplicate identifier "' + value + '"');
  }

  seen.add(value);
}

export function validateProfile(profile) {
  requireObject(profile, 'profile');

  for (const field of ['githubUsername', 'displayName', 'headline']) {
    requireText(profile[field], 'profile.' + field);
  }

  if (profile.biography !== undefined) requireText(profile.biography, 'profile.biography');
  if (profile.publishReadme !== undefined && typeof profile.publishReadme !== 'boolean') {
    throw new TypeError('profile.publishReadme must be a boolean when configured');
  }

  if (!githubUsername.test(profile.githubUsername)) {
    throw new TypeError('profile.githubUsername must be a GitHub username');
  }

  requireObject(profile.links, 'profile.links');

  requireHttpsUrl(profile.links.portfolio, 'profile.links.portfolio');
  requireHttpsUrl(profile.links.repositories, 'profile.links.repositories');
  requireHttpsUrl(profile.links.linkedin, 'profile.links.linkedin');
  requireText(profile.links.email, 'profile.links.email');

  if (!emailAddress.test(profile.links.email)) {
    throw new TypeError('profile.links.email must be a plain email address');
  }

  if (!Number.isSafeInteger(profile.bountyMultiplier) || profile.bountyMultiplier <= 0) {
    throw new TypeError('profile.bountyMultiplier must be a positive safe integer');
  }

  requireList(profile.technologyCategories, 'profile.technologyCategories');
  const categoryIds = new Set();
  const technologyIds = new Set();

  for (const [index, category] of profile.technologyCategories.entries()) {
    const path = 'profile.technologyCategories[' + index + ']';
    requireObject(category, path);
    requireUniqueId(category.id, categoryIds, path + '.id');
    requireText(category.domain, path + '.domain');
    requireList(category.technologies, path + '.technologies');

    for (const [technologyIndex, technology] of category.technologies.entries()) {
      const technologyPath = path + '.technologies[' + technologyIndex + ']';
      requireObject(technology, technologyPath);
      requireUniqueId(technology.id, technologyIds, technologyPath + '.id');
      requireText(technology.name, technologyPath + '.name');
    }
  }

  return profile;
}

export function validatePendingSnapshot(snapshot) {
  requireObject(snapshot, 'GitHub snapshot');

  if (snapshot.schemaVersion !== 1 || snapshot.status !== 'pending') {
    throw new TypeError('GitHub snapshot must use schema version 1 with pending status');
  }

  for (const field of pendingFields) {
    if (snapshot[field] !== null) {
      throw new TypeError('Pending GitHub snapshot ' + field + ' must be null');
    }
  }

  const fields = new Set(['schemaVersion', 'status', ...pendingFields]);
  for (const field of Object.keys(snapshot)) {
    if (!fields.has(field)) {
      throw new TypeError('Unexpected pending GitHub snapshot field: ' + field);
    }
  }

  return snapshot;
}

async function readJson(file) {
  const source = await readFile(file, 'utf8');

  try {
    return JSON.parse(source);
  } catch (error) {
    throw new SyntaxError('Invalid JSON in ' + file, { cause: error });
  }
}

export async function loadProfile(file = profileFile) {
  return validateProfile(await readJson(file));
}

export async function loadPendingSnapshot(file = snapshotFile) {
  return validatePendingSnapshot(await readJson(file));
}

export async function loadSnapshot(username, file = snapshotFile) {
  return validateSnapshot(await readJson(file), username);
}
