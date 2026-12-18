// Run once per idea. Copy only the starter's known files, never personal additions.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const starter = fileURLToPath(new URL('../', import.meta.url));
const files = JSON.parse(await readFile(join(starter, 'scripts/starter.json'), 'utf8'));
let folder = 'my-game';
for (let n = 2; ; n++) {
  try {
    await mkdir(folder);
    break;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    folder = 'my-game-' + n;
  }
}
for (const file of files) {
  const destination = join(folder, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(starter, file), destination);
}
for (const file of ['package.json', 'package-lock.json']) {
  const pkg = JSON.parse(await readFile(join(starter, file), 'utf8'));
  pkg.name = folder;
  if (pkg.packages) pkg.packages[''].name = folder;
  if (pkg.description) pkg.description = 'A Three.js browser game.';
  await writeFile(join(folder, file), JSON.stringify(pkg, null, 2) + '\n');
}
console.log('Created ' + folder + '. Edit and run npm commands inside this folder.');
