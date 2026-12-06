import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const source = name => fileURLToPath(new URL(name, import.meta.url));
const output = source('../assets');
const shell = await build({
  entryPoints: [source('site.jsx')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.css': 'empty' },
  write: false,
});

const page = { exports: {} };
new Function('require', 'module', 'exports', shell.outputFiles[0].text)(
  createRequire(import.meta.url), page, page.exports,
);

const browser = await build({
  entryPoints: { 'site': source('site.css'), 'interactions': source('interactions.js') },
  bundle: true,
  minify: true,
  legalComments: 'eof',
  format: 'esm',
  target: 'es2022',
  outdir: output,
  assetNames: 'fonts/[name]-[hash]',
  loader: { '.woff2': 'file', '.woff': 'file' },
  plugins: [{
    name: 'hairline-kernel-module',
    setup(bundle) {
      bundle.onLoad({ filter: /hairline-kernel\.js$/ }, async ({ path }) => ({
        contents: `${await readFile(path, 'utf8')}\nexport { HL };`,
      }));
    },
  }],
  write: false,
});

for (const file of browser.outputFiles) {
  await mkdir(dirname(file.path), { recursive: true });
  await writeFile(file.path, file.contents);
}

await copyFile(source('../../node_modules/@astryxdesign/theme-neutral/fonts/figtree.LICENSE.txt'), source('../assets/fonts/figtree.LICENSE.txt'));
await copyFile(source('../../node_modules/@fontsource/roboto-slab/LICENSE'), source('../assets/fonts/roboto-slab.LICENSE.txt'));
const revision = createHash('sha256');
for (const file of browser.outputFiles) revision.update(file.contents);
const version = revision.digest('hex').slice(0, 10);
const markup = page.exports.renderSite();

await writeFile(source('../index.html'), `<!doctype html>
<html lang="nb" data-theme="dark" data-astryx-theme="verkstedskiltet">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Vagle MC AS er et motorsykkelverksted i Sandnes med Indian og Harley-Davidson som spesialfelt.">
  <title>Vagle MC AS | MC-verksted i Sandnes</title>
  <link rel="icon" href="./assets/vagle-skjold.svg" type="image/svg+xml">
  <script>try{if(localStorage.getItem('vagle-mc-theme')==='light')document.documentElement.dataset.theme='light'}catch{}</script>
  <link rel="stylesheet" href="./assets/site.css?v=${version}">
  <script type="module" src="./assets/interactions.js?v=${version}"></script>
</head>
<body>
${markup}
<script>document.querySelector('body > [data-astryx-theme]').dataset.theme=document.documentElement.dataset.theme</script>
</body>
</html>
`);

console.log('Built the static v3 homepage and its local assets.');
