// Builds the site into dist/: copies the static page and creates the blog from Sanity posts.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { toHTML, escapeHTML } from '@portabletext/to-html';

const env = process.env;
const projectId = env.SANITY_PROJECT_ID;
const dataset = env.SANITY_DATASET || 'production';
const site = (env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:8001')).replace(/\/$/, '');
const BRAND = 'Desert Line';

const esc = (s) => escapeHTML(String(s ?? ''));
const img = (url, w) => (url && url.includes('cdn.sanity.io') ? `${url}?w=${w}&fit=max&auto=format` : url);
const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Muscat' });

async function getPosts() {
  if (!projectId) {
    // Sample posts are for local preview only, never for the live site.
    if (env.VERCEL_ENV === 'production' || env.SITE_URL) return [];
    return JSON.parse(await readFile('sample-posts.json', 'utf8'));
  }
  const query = `*[_type=="post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc){
    title, "slug": slug.current, publishedAt, _updatedAt, summary,
    "cover": cover.asset->url, "coverAlt": cover.alt,
    body[]{..., _type=="image" => {"url": asset->url}}
  }`;
  const res = await fetch(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}?perspective=published&query=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Sanity request failed: ${res.status} ${await res.text()}`);
  return (await res.json()).result;
}

const bodyHtml = (body) =>
  toHTML(body || [], {
    components: {
      types: {
        image: ({ value }) => (value.url ? `<img src="${esc(img(value.url, 1200))}" alt="${esc(value.alt)}" loading="lazy">` : ''),
      },
    },
  });

// The blog uses the same header as the home page, taken from index.html.
const indexHtml = await readFile('index.html', 'utf8');
const header = indexHtml
  .match(/<header class="main-header">[\s\S]*?<\/header>/)[0]
  .replaceAll('href="#', 'href="/#')
  .replaceAll('src="./', 'src="/')
  .replace('class="nav-link active"', 'class="nav-link"')
  .replace('href="/blog/" class="nav-link"', 'href="/blog/" class="nav-link active"');

// Same footer as the home page too.
const footer = indexHtml
  .match(/<footer class="main-footer">[\s\S]*?<\/footer>/)[0]
  .replaceAll('href="#', 'href="/#')
  .replaceAll('src="./', 'src="/');

function page({ title, description, path, image, type = 'website', jsonLd, content }) {
  const url = site + path;
  const share = image || `${site}/assets/images/cordless-drills.jpg`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(share)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:type" content="${type}">
<meta name="twitter:card" content="summary_large_image">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Outfit:wght@700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/blog.css">
</head>
<body>
${header}
<main class="blog-main">
${content}
</main>
${footer}
<script src="/header.js"></script>
${path === '/blog/' ? '<script src="/hero.js"></script>' : ''}
</body>
</html>
`;
}

const card = (p) => `<article class="product-card post-card">
  ${p.cover ? `<a class="product-image-container" href="/blog/${esc(p.slug)}/"><img src="${esc(img(p.cover, 700))}" alt="${esc(p.coverAlt || p.title)}" loading="lazy"></a>` : ''}
  <div class="product-info">
    <time datetime="${esc(p.publishedAt)}">${day(p.publishedAt)}</time>
    <h2 class="product-title">${esc(p.title)}</h2>
    <p class="product-desc">${esc(p.summary)}</p>
    <a class="btn btn-outline" href="/blog/${esc(p.slug)}/">READ MORE</a>
  </div>
</article>`;

// The latest posts rotate in the hero. All slides are in the HTML, so search engines see the links.
const hero = (posts) => {
  const latest = posts.slice(0, 5);
  if (!latest.length) return `<section class="blog-hero">
  <div class="container">
    <h1>BUILDING INSIGHTS<br>FROM DESERT LINE</h1>
    <p>Guides and news on building materials, hardware and power tools for projects in Oman.</p>
    <a class="btn btn-primary-white" href="#articles">READ ARTICLES</a>
  </div>
</section>`;
  return `<section class="blog-hero blog-slider">
  <h1 class="sr-only">Desert Line Blog</h1>
  ${latest.map((p, i) => `<div class="blog-slide${i ? '' : ' active'}">
    <div class="blog-slide-text">
      <time class="blog-tag" datetime="${esc(p.publishedAt)}">${day(p.publishedAt)}</time>
      <h2>${esc(p.title)}</h2>
      <p>${esc(p.summary)}</p>
      <a class="btn btn-dark" href="/blog/${esc(p.slug)}/">READ ARTICLE</a>
    </div>
    ${p.cover ? `<div class="blog-slide-media"><img src="${esc(img(p.cover, 1200))}" alt="${esc(p.coverAlt || p.title)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div>` : ''}
  </div>`).join('')}
</section>`;
};

async function write(file, data) {
  await mkdir(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  await writeFile(file, data);
}

const posts = await getPosts();
await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
// Only the files the website needs are published.
for (const f of ['styles.css', 'blog.css', 'script.js', 'header.js', 'hero.js', 'images', 'assets/images']) await cp(f, `dist/${f}`, { recursive: true });

const home = indexHtml
  .replace('content="./assets/images/cordless-drills.jpg"', `content="${site}/assets/images/cordless-drills.jpg"`)
  .replace('</head>', `    <link rel="canonical" href="${site}/">\n</head>`);
await write('dist/index.html', home);

await write('dist/blog/index.html', page({
  title: `Blog | ${BRAND} Hardware & Building Materials, Oman`,
  description: 'Guides and news on construction materials, hardware and power tools in Oman from Desert Line.',
  path: '/blog/',
  content: `${hero(posts)}
<div class="container blog-list" id="articles">${posts.length ? `<div class="post-grid">${posts.map(card).join('')}</div>` : '<p class="blog-empty">New articles are coming soon.</p>'}</div>`,
}));

for (const p of posts) {
  if (!/^[a-z0-9-]+$/.test(p.slug)) throw new Error(`Bad slug "${p.slug}": use lowercase letters, numbers and hyphens.`);
  await write(`dist/blog/${p.slug}/index.html`, page({
    title: `${p.title} | ${BRAND}`,
    description: p.summary || p.title,
    path: `/blog/${p.slug}/`,
    image: img(p.cover, 1200),
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary,
      datePublished: p.publishedAt, dateModified: p._updatedAt || p.publishedAt,
      image: p.cover ? img(p.cover, 1200) : undefined,
      author: { '@type': 'Organization', name: 'Desert Line Business International LLC' },
    },
    content: `<article class="post">
  <a class="post-back" href="/blog/">&larr; All articles</a>
  <h1>${esc(p.title)}</h1>
  <time datetime="${esc(p.publishedAt)}">${day(p.publishedAt)}</time>
  ${p.cover ? `<img class="post-cover" src="${esc(img(p.cover, 1200))}" alt="${esc(p.coverAlt || p.title)}">` : ''}
  <div class="post-body">${bodyHtml(p.body)}</div>
  <p><a class="btn btn-dark" href="/#contact">ASK FOR A QUOTE</a></p>
</article>`,
  }));
}

const urls = ['/', '/blog/', ...posts.map((p) => `/blog/${p.slug}/`)];
await write('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
await write('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log(`Built ${posts.length} post(s) into dist/ (${projectId ? 'Sanity' : 'sample data'}).`);
