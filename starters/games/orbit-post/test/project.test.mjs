import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const starter = fileURLToPath(new URL('../', import.meta.url));
test('a new game has all editable files and keeps earlier projects intact', async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), 'game starter '));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const create = () =>
    execFileSync(process.execPath, [join(starter, 'scripts/create-game.mjs')], { cwd });
  create();
  const first = join(cwd, 'my-game');
  await writeFile(join(first, 'src/shell.html'), 'my first idea');
  create();
  const second = join(cwd, 'my-game-2');
  assert.equal(await readFile(join(first, 'src/shell.html'), 'utf8'), 'my first idea');
  assert.deepEqual((await readdir(second)).sort(), [
    '.gitattributes',
    '.gitignore',
    'assets',
    'package-lock.json',
    'package.json',
    'scripts',
    'src',
    'test',
  ]);
  const files = JSON.parse(await readFile(join(starter, 'scripts/starter.json'), 'utf8'));
  for (const name of ['scripts/build.mjs', 'src/shell.html', 'src/main.js', 'assets/hero.glb']) {
    assert.ok(files.includes(name), 'Missing ' + name);
  }
  assert.ok(files.some((f) => f.startsWith('test/') && f.endsWith('.test.mjs')));
  for (const file of files) {
    assert.deepEqual(await readFile(join(second, file)), await readFile(join(starter, file)));
  }
  for (const file of ['package.json', 'package-lock.json']) {
    const pkg = JSON.parse(await readFile(join(second, file), 'utf8'));
    assert.equal(pkg.name, 'my-game-2');
    if (pkg.packages) assert.equal(pkg.packages[''].name, pkg.name);
  }
});
