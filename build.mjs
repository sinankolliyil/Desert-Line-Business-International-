// Writes dist/. On Vercel only the fixed files go there; api/render.mjs makes the pages on each visit.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { render } from './site.mjs';

const files = await render();
await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
// Only the files the website needs are published.
for (const f of ['styles.css', 'blog.css', 'script.js', 'header.js', 'hero.js', 'forms.js', 'offers.js', 'contact-button.js', 'images', 'assets/images']) await cp(f, `dist/${f}`, { recursive: true });

const names = process.env.VERCEL ? ['404.html', 'robots.txt'] : Object.keys(files);
for (const name of names) {
  const path = `dist/${name}`;
  await mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true });
  await writeFile(path, files[name]);
}
console.log(`Built ${names.length} page file(s) into dist/.`);
