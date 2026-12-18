// Bundle the game and all its assets into a single offline HTML file.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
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
  loader: { '.glb': 'binary', '.woff2': 'dataurl' },
});
const html = await read('src/shell.html');
const byType = (ext) => bundled.outputFiles.find((o) => o.path.endsWith(ext)).text;
const notices = await Promise.all(
  ['THREE-LICENSE', 'COOKBOOK-LICENSE', 'NUNITO-OFL', 'LILITA-OFL'].map((n) =>
    read('assets/' + n + '.txt'),
  ),
);
const page = html
  .replace('/*STYLE*/', () => byType('.css'))
  .replace('/*GAME*/', () => byType('.js').replace(/<\/script/gi, '<\\/script'))
  .replace(
    '<!--LICENSES-->',
    () => '<script type="text/plain" id="credits">\n' + notices.join('\n') + '\n</script>',
  );
if (
  /<(?:script|img|link)[^>]+(?:href|src)="https?:/i.test(page) ||
  /\/\*(?:CONFIG|STYLE|GAME)\*\//.test(page)
)
  throw new Error('Incomplete offline bundle');

if (process.argv.includes('--check')) {
  const current = await read('Play.html').catch(() => '');
  if (page !== current) {
    console.error('Play.html is out of date. Run npm run build to include your changes.');
    process.exitCode = 1;
  } else console.log('Play.html matches the source and assets.');
} else {
  await writeFile('Play.html', page);
  console.log(
    'Play.html • ' + (Buffer.byteLength(page) / 1e6).toFixed(2) + ' MB • open in your browser',
  );
}
