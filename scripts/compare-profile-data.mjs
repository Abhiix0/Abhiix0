import { isDeepStrictEqual } from 'node:util';
import { loadProfile } from '../src/config.mjs';
import { createGithubClient } from '../src/github-client.mjs';
import { collectGithubSnapshot } from '../src/github-data.mjs';
import { productionDataToken } from '../src/profile-pipeline.mjs';

try {
  const probe = productionDataToken();
  const reference = process.env.PROFILE_REFERENCE_TOKEN?.trim();
  if (!reference || reference === probe) {
    throw new Error('Use a separate PROFILE_REFERENCE_TOKEN verified for the intended public visibility.');
  }
  const today = new Date();
  const closedDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - 1);
  const profile = await loadProfile();
  const read = token => collectGithubSnapshot(createGithubClient({ token }), profile.githubUsername, () => closedDay);
  const [expected, actual] = await Promise.all([read(reference), read(probe)]);
  if (!isDeepStrictEqual(expected.contributions, actual.contributions)) {
    throw new Error('Contribution visibility differs between credentials for the same closed UTC period.');
  }
  if (!isDeepStrictEqual(expected.repositories, actual.repositories)) {
    throw new Error('Public repository, star or language data differs. Check credential access and retry if data changed during collection.');
  }
  console.log('Credential comparison matched all daily contributions, public repositories, stars and language bytes.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
