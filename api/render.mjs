// Makes a page from Sanity when it is visited. Vercel keeps a copy and renews it about once a minute.
import { render } from '../site.mjs';

const TYPES = { html: 'text/html', xml: 'application/xml', txt: 'text/plain' };

export default async function handler(req, res) {
  const path = String(req.query?.path ?? new URL(req.url, 'http://localhost').searchParams.get('path') ?? '/');
  const clean = path.replace(/^\/+|\/+$/g, '');
  const name = /\.(xml|txt)$/.test(clean) ? clean : `${clean ? `${clean}/` : ''}index.html`;
  try {
    const files = await render();
    const found = Object.hasOwn(files, name);
    const file = found ? name : '404.html';
    res.statusCode = found ? 200 : 404;
    res.setHeader('Content-Type', `${TYPES[file.split('.').pop()]}; charset=utf-8`);
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=60, stale-while-revalidate=86400');
    res.end(files[file]);
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.setHeader('Cache-Control', 'no-store');
    res.end('The page could not be loaded. Please try again in a minute.');
  }
}
