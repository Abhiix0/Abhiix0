import { fileURLToPath } from 'node:url';
import { runProfileCommand } from '../src/profile-pipeline.mjs';

try {
  const result = await runProfileCommand(fileURLToPath(new URL('../', import.meta.url)), process.argv[2] ?? 'render');
  console.log(result);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
