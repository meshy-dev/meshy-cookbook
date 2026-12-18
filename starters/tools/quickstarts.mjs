// Build a portable set of guides and samples. No API calls, credentials or webapp needed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, posix, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const source = 'starters/quickstarts';
const game = 'starters/games/pips-fuel-run';
const knight = 'examples/09-image-to-animated-character';
const out = join(root, 'starters/dist/quickstarts');
const repository = 'meshy-dev/meshy-cookbook';
const check = process.argv.includes('--check');
const files = new Map();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim();
const revision = existsSync(join(root, '.git')) ? git('rev-parse', 'HEAD') : null;
const dirty = !revision || Boolean(git('status', '--porcelain', '--', 'starters', knight, 'LICENSE'));
if (process.argv.includes('--require-clean')) {
  assert.ok(!dirty, 'Build a release from a clean Cookbook checkout.');
}

function read(path) {
  const file = join(root, path);
  assert.equal(realpathSync(file), file, 'Expected a regular source file: ' + path);
  const bytes = readFileSync(file);
  assert.ok(bytes.length > 0, 'Empty quickstart input: ' + path);
  // The existing public recipe thumbnail retains its published source metadata.
  if (path.startsWith('starters/')) assert.ok(!bytes.includes('meshy:ContentID='), 'Check sample ' + path);
  return bytes;
}

// Export friendly filenames without storing copies of the game or recipe assets.
const samples = {
  'my-robot/robot.png': source + '/assets/robot.png',
  'robot-3d.png': source + '/assets/robot-3d.png',
  'robot-in-motion.gif': source + '/assets/robot-in-motion.gif',
  'my-robot/pip-blue.png': source + '/assets/pip-blue.png',
  'my-robot/pip.glb': game + '/assets/pip.glb',
  'pip-game.jpg': game + '/docs/preview.jpg',
  'my-character/knight.png': knight + '/input/concept-art.png',
  'my-character/knight-model.png': knight + '/assets/result.png',
  'my-character/knight-jump.gif': knight + '/assets/jump.gif',
  'my-character/NOTICE.txt': 'LICENSE',
};
const links = new Map();
for (const [name, path] of Object.entries(samples)) {
  files.set(name, read(path));
  links.set(posix.relative(source, path), name);
}
const pip = files.get('my-robot/pip.glb');
const modelHash = read('starters/models.sha256').toString().split('\n')
  .find(line => line.endsWith('  games/pips-fuel-run/assets/pip.glb'));
assert.equal(modelHash?.slice(0, 64), hash(pip), 'Review the Pip model checksum');

// Use the same locked Three.js, loader and license as the game.
const gameDir = join(root, game);
const pinned = JSON.parse(read(game + '/package-lock.json')).packages;
for (const name of ['three', 'esbuild']) {
  const key = 'node_modules/' + name;
  const pkg = join(gameDir, key, 'package.json');
  const installed = existsSync(pkg) && JSON.parse(readFileSync(pkg)).version;
  assert.equal(installed, pinned[key].version, 'Install preview dependencies with npm ci --prefix ' + game);
}
const require = createRequire(join(gameDir, 'package.json'));
const { build } = require('esbuild');
const engine = await build({
  stdin: {
    contents: `export { Box3, Vector3, Group, WebGLRenderer, Scene, OrthographicCamera,
      HemisphereLight, DirectionalLight, LoadingManager } from 'three';
      export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';`,
    resolveDir: gameDir,
  },
  write: false, bundle: true, minify: true, target: 'es2020',
  format: 'iife', globalName: 'Engine', legalComments: 'inline',
});
const template = read(source + '/preview.html').toString();
assert.equal(template.split('<!-- BUNDLE -->').length, 2);
const bundle = [
  '<!-- The code below bundles Three.js, the GLB loader and Pip for offline use. -->',
  '<script>/*\n' + read(game + '/assets/THREE-LICENSE.txt') + '*/',
  engine.outputFiles[0].text.replace(/<\/script/gi, '<\\/script') + '</script>',
  '<script id="sample" type="application/octet-stream">\n' + pip.toString('base64') + '\n</script>',
].join('\n');
const preview = template.replace('<!-- BUNDLE -->', () => bundle);
assert.doesNotMatch(preview, /<(?:script|img|link)[^>]+(?:href|src)="https?:/i);
files.set('my-robot/bring-it-to-life.html', preview);

const guides = JSON.parse(read(source + '/guides.json'));
assert.deepEqual(Object.keys(guides), ['image-to-3d', 'text-to-3d', 'rigging-and-animation', 'retexturing']);
const documents = ['README.md', ...Object.keys(guides).map(id => id + '.md')];
function portableLink(link) {
  const [path, fragment] = link.split('#');
  if (!path || /^https:\/\//.test(path) || documents.includes(path)) return link;
  const local = links.get(path);
  if (local) return local;
  const target = posix.join(source, path);
  assert.ok(target.startsWith('starters/') && existsSync(join(root, target)), 'Broken link: ' + link);
  return 'https://github.com/' + repository + '/blob/main/' + target + (fragment ? '#' + fragment : '');
}
for (const file of documents) {
  const markdown = read(source + '/' + file).toString();
  const doc = markdown.replace(/(\]\(|<img src=")([^)"\s]+)/g, (_, prefix, link) => prefix + portableLink(link));
  const slug = file.slice(0, -3);
  if (guides[slug]) {
    const { labels, paid } = guides[slug];
    const prompts = text => Array.from(text.matchAll(/^```text\n([\s\S]+?)\n```$/gm), m => m[1]);
    const blocks = prompts(markdown);
    assert.deepEqual(prompts(doc), blocks, 'Never rewrite the prompts in ' + file);
    assert.equal(labels.length, blocks.length, 'Check prompt labels for ' + file);
    assert.deepEqual(paid, blocks.flatMap((s, i) => /No paid retries/.test(s) ? [i] : []),
      'Check paid steps in ' + file);
    assert.ok(blocks.some(s => s.includes('get_balance')), 'Missing account check in ' + file);
  }
  files.set(file, doc);
}
const sha256 = Object.fromEntries(Array.from(files, ([name, data]) => [name, hash(data)]));
const manifest = { version: 1, repository, revision, dirty, source, guides, sha256 };
files.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n');

// A stale build or an unrelated file must never become part of a release.
if (existsSync(out)) {
  for (const name of readdirSync(out, {recursive: true, encoding: 'utf8'})) {
    const file = name.replaceAll('\\', '/');
    assert.ok(files.has(file) || ['my-robot', 'my-character'].includes(file),
      'Unexpected file in starters/dist/quickstarts: ' + name);
    assert.equal(realpathSync(join(out, name)), join(out, name), 'Unexpected link: ' + name);
  }
}
for (const [name, data] of files) {
  const path = join(out, name);
  if (check) {
    assert.ok(existsSync(path) && hash(readFileSync(path)) === hash(data),
      'Missing or stale quickstart export: ' + name);
  } else {
    mkdirSync(dirname(path), {recursive: true});
    assert.equal(realpathSync(dirname(path)), dirname(path));
    writeFileSync(path, data);
  }
}
console.log((check ? 'Verified' : 'Built') + ' four quickstarts and samples in starters/dist/quickstarts' +
  (dirty ? ' (working copy)' : ' at ' + revision.slice(0, 12)));
