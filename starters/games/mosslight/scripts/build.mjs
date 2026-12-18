// Bundle the game and its models into one file that opens from disk.
import { build } from 'esbuild';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (file) => readFile(file, 'utf8');
const bundled = await build({
  entryPoints: ['src/main.js', 'src/style.css'],
  outdir: 'virtual',
  write: false,
  minify: true,
  bundle: true,
  target: 'es2020',
  format: 'iife',
  legalComments: 'inline',
  loader: {
    '.glb': 'binary', '.woff2': 'dataurl', '.woff': 'dataurl',
    '.png': 'dataurl', '.webp': 'dataurl', '.svg': 'dataurl', '.jpg': 'dataurl',
  },
});
const byType = (ext) => bundled.outputFiles.find((o) => o.path.endsWith(ext)).text;
const files = (await readdir('assets')).filter(file => /-(OFL|LICENSE)\.txt$/.test(file)).sort();
const notices = await Promise.all(files.map(file => read('assets/' + file)));
const safeScript = text => text.replace(/<\/script/gi, '<\\/script');
const template = await read('src/shell.html');
for (const mark of ['/*STYLE*/', '/*GAME*/', '<!--LICENSES-->']) {
  if (!template.includes(mark)) throw new Error('Missing marker in src/shell.html: ' + mark);
}
const page = template
  .replace('/*STYLE*/', () => byType('.css'))
  .replace('/*GAME*/', () => safeScript(byType('.js')))
  .replace('<!--LICENSES-->', () =>
    '<script type="text/plain" id="credits">\n' + safeScript(notices.join('\n')) + '\n</script>');
if (/<(?:script|img|link)[^>]+(?:href|src)=["']https?:/i.test(page) ||
    /\/\*(?:CONFIG|STYLE|GAME)\*\//.test(page)) throw new Error('Incomplete offline bundle');

if (process.argv.includes('--check')) {
  const current = await read('Play.html').catch(() => '');
  if (page !== current) throw new Error('Play.html is out of date. Run npm run build.');
  console.log('Play.html matches the source and assets.');
} else {
  await writeFile('Play.html', page);
  console.log('Play.html • ' + (Buffer.byteLength(page) / 1e6).toFixed(2) + ' MB • open in your browser');
}
