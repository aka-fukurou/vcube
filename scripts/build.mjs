// Static build: composes pages from the shared shell and copies assets to dist/.
import { mkdir, writeFile, copyFile, readdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { renderPage } from '../src/template/shell.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
await mkdir(path.join(dist, 'css'), { recursive: true });
await mkdir(path.join(dist, 'js'), { recursive: true });
await copyFile(path.join(root, 'src/tokens/tokens.css'), path.join(dist, 'css/tokens.css'));
await copyFile(path.join(root, 'src/css/page-template.css'), path.join(dist, 'css/page-template.css'));
await copyFile(path.join(root, 'src/js/page-template.js'), path.join(dist, 'js/page-template.js'));

const pagesDir = path.join(root, 'src/pages');
const files = (await readdir(pagesDir)).filter((f) => f.endsWith('.mjs'));
for (const f of files) {
  const page = (await import(pathToFileURL(path.join(pagesDir, f)).href)).default;
  await writeFile(path.join(dist, page.file), renderPage(page));
}
await writeFile(path.join(dist, 'index.html'), '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=global-dashboard.html"><title>VantageCube</title>');
console.log(`Built ${files.length} pages to dist/`);
