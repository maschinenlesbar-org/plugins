// node scripts/forward.mjs FOLDER: writes what is served under https://maschinenlesbar.org/plugins/.
//
// The list of tools is https://maschinenlesbar.org/tools/, and every tool has its own website. The
// addresses this repository had before lead there: /plugins/ to the list, /plugins/<name>/ to the
// tool, in English and under de/ in German. GitHub Pages has no redirects of its own.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node scripts/forward.mjs FOLDER');
  process.exit(2);
}
const home = 'https://maschinenlesbar.org/';
const { plugins } = JSON.parse(readFileSync(new URL('../.claude-plugin/marketplace.json', import.meta.url), 'utf8'));

const pages = { 'index.html': `${home}tools/`, 'de/index.html': `${home}de/tools/`, '404.html': `${home}tools/` };
for (const { name, source } of plugins) {
  const tool = source.repo.split('/')[1];
  pages[`${name}/index.html`] = `${home}${tool}/`;
  pages[`de/${name}/index.html`] = `${home}${tool}/de/`;
}

for (const [name, to] of Object.entries(pages)) {
  mkdirSync(dirname(join(folder, name)), { recursive: true });
  writeFileSync(
    join(folder, name),
    `<!doctype html>
<html lang="${name.startsWith('de/') ? 'de' : 'en'}">
<meta charset="utf-8">
<title>maschinenlesbar.org</title>
<link rel="canonical" href="${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<p><a href="${to}">${to}</a></p>
</html>
`,
  );
}
console.log(`${Object.keys(pages).length} pages in ${folder}`);
