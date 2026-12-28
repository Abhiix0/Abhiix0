import { copyFile, mkdir, readFile, readdir, rename, rmdir, stat, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const directory = '.grand-line-publication';
const targetPath = /^(?:data\/github\.json|README(?:\.grand-line)?\.md|preview\/p02\.html|assets\/grand-line\/(?:animated|static)\/(?:[a-z\d-]+\/)*[a-z\d-]+\.svg)$/;

async function optionalRead(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function clearStage(stage) {
  for (const name of await readdir(stage)) await unlink(join(stage, name));
  await rmdir(stage);
}

function checkedTarget(root, path) {
  if (typeof path !== 'string' || !targetPath.test(path)) throw new Error('Invalid publication target.');
  return join(root, path);
}

async function restore(root, stage, journal, replace) {
  for (const [index, entry] of journal.entries()) {
    const target = checkedTarget(root, entry.path);
    if (entry.existed) {
      const restored = join(stage, 'restore-' + index);
      await copyFile(join(stage, 'old-' + index), restored);
      await replace(restored, target);
    } else if (await optionalRead(target)) {
      await unlink(target);
    }
  }
}

function processAlive(pid) {
  if (!Number.isSafeInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code !== 'ESRCH';
  }
}

export async function recoverPublication(root) {
  const stage = join(root, directory);
  const modified = await stat(stage).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!modified) return false;
  const owner = await optionalRead(join(stage, 'owner'));
  if ((owner && processAlive(Number(owner.toString()))) ||
      (!owner && Date.now() - modified.mtimeMs < 30_000)) {
    throw new Error('A profile publication may still be running. Wait for it before recovering.');
  }

  const marker = join(stage, 'journal.json');
  const content = await optionalRead(marker);
  if (content) {
    await restore(root, stage, JSON.parse(content), rename);
    await unlink(marker);
  }
  await clearStage(stage);
  return true;
}

export async function withPublication(root, operation, { replace = rename } = {}) {
  const stage = join(root, directory);
  try {
    await mkdir(stage);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error('Profile publication is locked. If the previous process stopped, run npm run data:recover.');
  }
  let retainRecovery = false;

  async function publish(files) {
    const journal = [];
    for (const [path, content] of files) {
      const target = checkedTarget(root, path);
      const before = await optionalRead(target);
      if (before?.toString('utf8').replaceAll('\r\n', '\n') === content) continue;
      const index = journal.length;
      if (before) await writeFile(join(stage, 'old-' + index), before, { flush: true });
      await writeFile(join(stage, 'new-' + index), content, { flush: true });
      await mkdir(dirname(target), { recursive: true });
      journal.push({ path, existed: before !== null });
    }
    if (!journal.length) return 0;

    const marker = join(stage, 'journal.json');
    await writeFile(marker + '.tmp', JSON.stringify(journal), { flush: true });
    await rename(marker + '.tmp', marker);
    const applied = [];
    try {
      for (const [index, { path }] of journal.entries()) {
        await replace(join(stage, 'new-' + index), checkedTarget(root, path));
        applied.push(journal[index]);
      }
      await unlink(marker);
    } catch (error) {
      try {
        await restore(root, stage, applied, replace);
        await unlink(marker);
      } catch {
        retainRecovery = true;
        throw new Error('Profile rollback was interrupted. Run npm run data:recover after resolving the filesystem error.');
      }
      throw error;
    }
    return journal.length;
  }

  try {
    await writeFile(join(stage, 'owner'), String(process.pid), { flush: true });
    return await operation(publish);
  } finally {
    if (!retainRecovery) await clearStage(stage);
  }
}
