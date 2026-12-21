// Makes every page from index.html and the Sanity content. Used by build.mjs (your computer)
// and api/render.mjs (the live site).
import { readFile } from 'node:fs/promises';
import { toHTML, escapeHTML } from '@portabletext/to-html';

const env = process.env;
// The Project ID is public, so the live site needs no setting for it.
const projectId = env.SANITY_PROJECT_ID || (env.VERCEL ? 'rbp0jlmu' : undefined);
const dataset = env.SANITY_DATASET || 'production';
// Keep production links independent of preview settings.
const site = (env.VERCEL_ENV === 'production'
  ? 'https://desertlineoman.com'
  : env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:8001')
).replace(/\/$/, '');
const BRAND = 'Desert Line';

const esc = (s) => escapeHTML(String(s ?? ''));
const img = (url, w) => (url && url.includes('cdn.sanity.io') ? `${url}?w=${w}&fit=max&auto=format` : url);
const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Muscat' });

async function sanity(query) {
  const res = await fetch(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}?perspective=published&query=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Sanity request failed: ${res.status} ${await res.text()}`);
  return (await res.json()).result;
}

// Sample content is for local preview only, never for the live site.
async function sample(file) {
  if (env.VERCEL_ENV === 'production' || env.SITE_URL) return [];
  return JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
}

const getPosts = () => projectId
  ? sanity(`*[_type=="post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc){
      title, "slug": slug.current, publishedAt, _updatedAt, summary,
      "cover": cover.asset->url, "coverAlt": cover.alt,
      body[]{..., _type=="image" => {"url": asset->url}}
    }`)
  : sample('sample-posts.json');

// Ended offers are left out. Start and end are also checked in the browser (offers.js).
const getOffers = async () => (projectId
  ? await sanity(`*[_type=="offer" && defined(slug.current)] | order(_createdAt desc){
      title, "slug": slug.current, "category": category->title, badge, oldPrice, offerPrice,
      summary, description, details, startDate, endDate, "image": image.asset->url, "imageAlt": image.alt,
      "gallery": gallery[defined(asset)]{"url": asset->url, alt}
    }`)
  : await sample('sample-offers.json')
).filter((o) => !o.endDate || Date.parse(endOf(o.endDate)) >= Date.now());

const getCategories = () => projectId
  ? sanity(`*[_type=="category" && defined(slug.current)] | order(order asc, title asc){
      title, "slug": slug.current, summary, description, "image": image.asset->url, "imageAlt": image.alt
    }`)
  : [];

// Used only until brands are added in Sanity.
const LOCAL_BRANDS = [['Makita', 'makita.png'], ['Bosch', 'bosch.png'], ['Jotun', 'jotun.png'], ['Schneider Electric', 'schneider.jpg'], ['Kistenmacher', 'kistenmacher.svg'], ['Pegler', 'pegler.jpg'], ['Grohe', 'grohe.jpg']]
  .map(([name, file]) => ({ name, logo: `/images/logo-${file}` }));
const getBrands = async () => {
  const list = projectId ? await sanity(`*[_type=="brand" && defined(logo.asset)] | order(order asc, name asc){name, "logo": logo.asset->url}`) : [];
  return list.length ? list : LOCAL_BRANDS;
};
const logo = (b) => `<img src="${esc(img(b.logo, 360))}" alt="${esc(b.name)}" loading="lazy">`;

// The sliding row holds the list twice, so the loop has no gap.
function marquee(brands) {
  const row = Array.from({ length: Math.ceil(14 / brands.length) }, () => brands).flat();
  const group = (hidden) => `<ul class="brand-group"${hidden ? ' aria-hidden="true"' : ''}>${row.map((b) => `<li>${logo(b)}</li>`).join('')}</ul>`;
  return `<div class="brand-marquee"><div class="brand-track" style="animation-duration:${row.length * 4}s">${group(false)}${group(true)}</div></div>`;
}

// Offer dates are whole days in Oman time.
const startOf = (d) => `${d}T00:00:00+04:00`;
const endOf = (d) => `${d}T23:59:59+04:00`;

const bodyHtml = (body) =>
  toHTML(body || [], {
    components: {
      types: {
        image: ({ value }) => (value.url ? `<img src="${esc(img(value.url, 1200))}" alt="${esc(value.alt)}" loading="lazy">` : ''),
      },
    },
  });

// The blog uses the same header as the home page, taken from index.html.
const indexHtml = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const header = indexHtml
  .match(/<header class="main-header">[\s\S]*?<\/header>/)[0]
  .replaceAll('href="#', 'href="/#')
  .replaceAll('src="./', 'src="/')
  .replace('class="nav-link active"', 'class="nav-link"');

// Same footer as the home page too.
const footer = indexHtml
  .match(/<footer class="main-footer">[\s\S]*?<\/footer>/)[0]
  .replaceAll('href="#', 'href="/#')
  .replaceAll('src="./', 'src="/');

function page({ title, description, path, image, type = 'website', jsonLd, content, scripts = [], noindex = false }) {
  const section = `/${path.split('/')[1]}/`;
  const url = site + path;
  const share = image || `${site}/assets/images/cordless-drills.jpg`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`}
<link rel="icon" type="image/png" href="/assets/images/favicon.png">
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
${header.replace(`href="${section}" class="nav-link"`, `href="${section}" class="nav-link active"`)}
<main class="blog-main">
${content}
</main>
${footer}
<script src="/header.js"></script>
<script src="/contact-button.js"></script>
${scripts.map((f) => `<script src="/${f}"></script>`).join('\n')}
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

const whatsapp = (text) => `https://wa.me/96878379088?text=${encodeURIComponent(text)}`;
const price = (n) => `OMR ${Number(n).toFixed(3)}`;
const prices = (o) => (o.offerPrice != null
  ? `<p class="offer-price">${o.oldPrice != null ? `<s>Was ${price(o.oldPrice)}</s>` : ''}<strong><small>OMR</small>${Number(o.offerPrice).toFixed(3)}</strong></p>`
  : '');
const saving = (o) => (o.oldPrice != null && o.offerPrice != null && o.oldPrice > o.offerPrice
  ? `<p class="offer-save">You save ${price(o.oldPrice - o.offerPrice)}</p>`
  : '');
const dates = (o) => `${o.startDate ? ` data-starts="${esc(startOf(o.startDate))}"` : ''}${o.endDate ? ` data-ends="${esc(endOf(o.endDate))}"` : ''}`;
const until = (o) => (o.endDate ? `<p class="offer-until">Valid until ${day(endOf(o.endDate))}</p>` : '');
const picture = (o, w) => (o.image ? `<img src="${esc(img(o.image, w))}" alt="${esc(o.imageAlt || o.title)}">` : '');

// Main picture with thumbnails under it when the offer has more pictures.
const gallery = (o) => {
  const main = `<div class="offer-media">${picture(o, 1200)}</div>`;
  if (!o.image || !o.gallery?.length) return `<div class="offer-gallery">${main}</div>`;
  const all = [{ url: o.image, alt: o.imageAlt }, ...o.gallery];
  return `<div class="offer-gallery">${main}<div class="offer-thumbs">${all.map((g, i) => `<button type="button" class="offer-thumb${i ? '' : ' active'}" data-full="${esc(img(g.url, 1200))}" data-alt="${esc(g.alt || o.title)}" aria-label="Show picture ${i + 1}"><img src="${esc(img(g.url, 200))}" alt="" loading="lazy"></button>`).join('')}</div></div>`;
};

// The message already written for the customer in email and WhatsApp.
const enquiry = (o) => [
  'Hello, I am interested in this offer:',
  '',
  `Product: ${o.title}`,
  o.category && `Category: ${o.category}`,
  `Offer: ${o.badge}`,
  o.offerPrice != null && `Offer price: ${price(o.offerPrice)}${o.oldPrice != null ? ` (was ${price(o.oldPrice)})` : ''}`,
  o.endDate && `Valid until: ${day(endOf(o.endDate))}`,
  `Link: ${site}/offers/${o.slug}/`,
  '',
  'Please share more details.',
].filter((line) => line !== false && line != null && line !== 0 && line !== undefined).join('\n');

const offerCard = (o) => `<article class="product-card offer-card"${dates(o)}>
  <a class="product-image-container" href="/offers/${esc(o.slug)}/">${picture(o, 700)}<span class="offer-badge">${esc(o.badge)}</span></a>
  <div class="product-info">
    ${o.category ? `<span class="offer-category">${esc(o.category)}</span>` : ''}
    <h2 class="product-title">${esc(o.title)}</h2>
    <p class="offer-summary">${esc(o.summary)}</p>
    ${prices(o)}
    ${saving(o)}
    <p class="offer-left" hidden></p>
    ${until(o)}
    <a class="btn btn-dark" href="/offers/${esc(o.slug)}/">VIEW DEAL</a>
  </div>
</article>`;

const mailto = (subject, body) => `mailto:desertlineoman@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// Home page product cards and popups from Sanity. With no categories there, index.html is left as written.
function withCategories(html, list) {
  if (!list.length) return html;
  const cards = list.map((c) => `<div class="product-card reveal-on-scroll">
    <div class="product-image-container">${c.image ? `<img loading="lazy" src="${esc(img(c.image, 700))}" alt="${esc(c.imageAlt || c.title)}">` : ''}</div>
    <div class="product-info">
      <h3 class="product-title">${esc(c.title)}</h3>
      <p class="product-desc">${esc(c.summary)}</p>
      <button class="btn btn-outline view-details-btn" data-product="${esc(c.slug)}">VIEW DETAILS</button>
    </div>
  </div>`).join('\n');
  const data = Object.fromEntries(list.map((c) => [c.slug, { title: c.title, image: img(c.image, 900), desc: c.description || c.summary }]));
  const start = html.indexOf('<div class="products-grid">');
  // The grid ends at the closing tag that balances its opening one.
  const tags = /<div\b|<\/div>/g;
  tags.lastIndex = start;
  let depth = 0;
  let match;
  while ((match = tags.exec(html))) {
    depth += match[0] === '</div>' ? -1 : 1;
    if (!depth) break;
  }
  if (start < 0 || !match) throw new Error('products-grid not found in index.html');
  return (html.slice(0, start) + `<div class="products-grid">\n${cards}\n` + html.slice(match.index))
    .replace('<script src="script.js"></script>', () => `<script>window.SITE_CATEGORIES=${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n    <script src="script.js"></script>`);
}

// Structured data: tells Google and AI assistants who the business is and what a page holds.
const business = {
  '@context': 'https://schema.org',
  '@type': 'HardwareStore',
  '@id': `${site}/#business`,
  name: 'Desert Line Business International LLC',
  alternateName: BRAND,
  url: `${site}/`,
  logo: `${site}/assets/images/desert-line-logo.png`,
  image: `${site}/assets/images/cordless-drills.jpg`,
  telephone: '+96878379088',
  email: 'desertlineoman@gmail.com',
  vatID: 'OM1100441368',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Building 15445, Way 8380, near BEC Warehouse, Misfah',
    addressLocality: 'Muscat',
    postalCode: '113',
    addressCountry: 'OM',
  },
  areaServed: { '@type': 'Country', name: 'Oman' },
  hasMap: 'https://maps.app.goo.gl/oXtdrZQpVNFSc3Y38',
  sameAs: ['https://www.instagram.com/desertlinebusiness'],
};
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const crumbs = (...trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + path })),
});

// Returns the pages as { 'blog/index.html': '<!DOCTYPE html>...' }.
export async function render() {
const files = {};
const write = (file, data) => { files[file.replace('dist/', '')] = data; };
// A wrong slug hides only its own page.
const usable = (item) => /^[a-z0-9-]+$/.test(item.slug) || console.warn(`Skipped "${item.slug}": slugs use lowercase letters, numbers and hyphens.`);
const [allPosts, allOffers, categories, brands] = await Promise.all([getPosts(), getOffers(), getCategories(), getBrands()]);
const posts = allPosts.filter(usable);
const offers = allOffers.filter(usable);

const home = withCategories(indexHtml, categories)
  .replace('<!-- brands -->', () => marquee(brands))
  .replace('content="./assets/images/cordless-drills.jpg"', `content="${site}/assets/images/cordless-drills.jpg"`)
  .replace('</head>', () => `    <link rel="canonical" href="${site}/">
    <meta property="og:url" content="${site}/">
    <meta property="og:site_name" content="${BRAND}">
    <meta property="og:locale" content="en_OM">
    <meta name="twitter:card" content="summary_large_image">
    ${ld({ ...business, ...(categories.length ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Product categories', itemListElement: categories.map((c) => ({ '@type': 'OfferCatalog', name: c.title })) } } : {}) })}
</head>`);
await write('dist/index.html', home);

await write('dist/blog/index.html', page({
  title: `Blog | ${BRAND} Hardware & Building Materials, Oman`,
  description: 'Guides and news on construction materials, hardware and power tools in Oman from Desert Line.',
  path: '/blog/',
  scripts: ['hero.js'],
  content: `${hero(posts)}
<div class="container blog-list" id="articles">${posts.length ? `<div class="post-grid">${posts.map(card).join('')}</div>` : '<p class="blog-empty">New articles are coming soon.</p>'}</div>`,
}));

for (const p of posts) {
  await write(`dist/blog/${p.slug}/index.html`, page({
    title: `${p.title} | ${BRAND}`,
    description: p.summary || p.title,
    path: `/blog/${p.slug}/`,
    image: img(p.cover, 1200),
    type: 'article',
    jsonLd: [crumbs(['Blog', '/blog/'], [p.title, `/blog/${p.slug}/`]), {
      '@context': 'https://schema.org', '@type': 'BlogPosting', mainEntityOfPage: `${site}/blog/${p.slug}/`, publisher: business, headline: p.title, description: p.summary,
      datePublished: p.publishedAt, dateModified: p._updatedAt || p.publishedAt,
      image: p.cover ? img(p.cover, 1200) : undefined,
      author: { '@type': 'Organization', name: 'Desert Line Business International LLC' },
    }],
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

await write('dist/offers/index.html', page({
  title: `Offers | ${BRAND} Hardware & Building Materials, Oman`,
  description: 'Current offers on hardware, power tools and building materials from Desert Line in Oman.',
  path: '/offers/',
  scripts: ['offers.js'],
  content: `<section class="offer-head"><div class="offer-wrap"><h1>TODAY'S BEST<br><em>DEALS</em></h1><p>Special prices on tools, hardware and building materials, for a limited time.</p></div></section>
<div class="offer-wrap">
  <div class="offer-grid">${offers.map(offerCard).join('')}</div>
  <div class="offer-empty"${offers.length ? ' hidden' : ''}><h2>No offers right now</h2><p>New offers are added often. Ask us for today's best price.</p><a class="btn btn-dark" href="/#contact">CONTACT US</a></div>
</div>`,
}));

for (const o of offers) {
  await write(`dist/offers/${o.slug}/index.html`, page({
    title: `${o.title}: ${o.badge} | ${BRAND}`,
    description: o.summary?.length >= 50 ? o.summary : `${o.badge} on ${o.title} at Desert Line, Misfah, Muscat, Oman. ${o.summary || ''}`.trim(),
    path: `/offers/${o.slug}/`,
    image: img(o.image, 1200),
    scripts: ['offers.js'],
    jsonLd: [crumbs(['Offers', '/offers/'], [o.title, `/offers/${o.slug}/`]), {
      '@context': 'https://schema.org', '@type': 'Product', name: o.title,
      description: o.summary || o.description || o.title,
      image: o.image ? img(o.image, 1200) : undefined,
      category: o.category || undefined,
      offers: o.offerPrice == null ? undefined : {
        '@type': 'Offer', price: o.offerPrice, priceCurrency: 'OMR', url: `${site}/offers/${o.slug}/`,
        priceValidUntil: o.endDate || undefined, seller: { '@id': business['@id'] },
      },
    }],
    content: `<div class="offer-wrap offer-page">
  <a class="post-back offer-back" href="/offers/">&larr; All offers</a>
  <article class="offer-detail"${dates(o)}>
    ${gallery(o)}
    <div class="offer-info">
      ${o.category ? `<span class="offer-category">${esc(o.category)}</span>` : ''}
      <h1>${esc(o.title)}</h1>
      <div class="offer-deal">
        <div class="offer-row"><span class="offer-badge">${esc(o.badge)}</span><div><p class="offer-left" hidden></p>${until(o)}</div></div>
        ${prices(o)}
        ${saving(o)}
        <div class="offer-actions">
          <a class="btn btn-dark" href="${esc(mailto(`Offer enquiry: ${o.title}`, enquiry(o)))}">MAIL US</a>
          <a class="btn btn-outline" href="${esc(whatsapp(enquiry(o)))}" target="_blank" rel="noopener noreferrer">WHATSAPP US</a>
          <button type="button" class="offer-share" aria-label="Share this offer" title="Share"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i> <span aria-live="polite"></span></button>
        </div>
      </div>
      ${o.summary ? `<p>${esc(o.summary)}</p>` : ''}
      ${o.description && o.description !== o.summary ? `<p class="offer-text">${esc(o.description)}</p>` : ''}
      ${o.details?.length ? `<ul class="offer-points">${o.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
    </div>
  </article>
</div>`,
  }));
}

await write('dist/brands/index.html', page({
  title: `Our Brands | ${BRAND} Hardware & Building Materials, Oman`,
  description: `Brands available from Desert Line in Oman: ${brands.slice(0, 7).map((b) => b.name).join(', ')}.`,
  path: '/brands/',
  jsonLd: crumbs(['Brands', '/brands/']),
  content: `<div class="container brands-page"><h1>OUR TRUSTED BRANDS</h1><p class="brands-intro">Leading global and regional brands we supply.</p>
  <ul class="brand-grid">${brands.map((b) => `<li>${logo(b)}<span>${esc(b.name)}</span></li>`).join('')}</ul>
  <p class="brands-more"><a class="btn btn-dark" href="/#contact">ASK FOR A QUOTE</a></p></div>`,
}));

// Vercel shows this for any address that does not exist.
await write('dist/404.html', page({
  title: `Page not found | ${BRAND}`,
  description: 'This page does not exist.',
  path: '/404/',
  noindex: true,
  content: `<div class="container not-found"><h1>PAGE NOT FOUND</h1><p>The page you are looking for has moved or does not exist.</p>
  <p><a class="btn btn-dark" href="/">GO TO HOME</a> <a class="btn btn-outline" href="/offers/">SEE OFFERS</a></p></div>`,
}));


// Privacy and terms. They describe what this site really does: keep them true when forms or tools change.
const contactLine = 'Desert Line Business International LLC, Building 15445, Way 8380, Misfah, Muscat, Oman (PC 113). Email <a href="mailto:desertlineoman@gmail.com">desertlineoman@gmail.com</a>, phone <a href="tel:+96878379088">+968 7837 9088</a>.';
const legal = [
  ['privacy', 'Privacy Policy', 'How Desert Line in Oman handles the personal details you send through this website.', [
    ['Who we are', contactLine],
    ['What we receive', 'When you use a form, your email app or WhatsApp opens with your message written. We receive your name, email, phone number and message only if you press send there. The website itself does not save what you type.'],
    ['How we use it', 'Only to answer you, prepare quotes, handle orders and keep the records the law requires. We do not sell your details or send marketing you did not ask for.'],
    ['Cookies and tracking', 'This website sets no cookies of its own and uses no analytics or advertising trackers.'],
    ['Services that help run the site', 'The site is hosted by Vercel, loads fonts from Google Fonts, icons from cdnjs (Cloudflare) and offer and article pictures from Sanity. These services may receive technical details such as your IP address and browser type, and may process them outside Oman. Email, WhatsApp, Google Maps and Instagram follow their own privacy policies.'],
    ['How long we keep it', 'Only as long as needed to deal with your enquiry or order, or as long as the law requires.'],
    ['Your rights', 'Under the Oman Personal Data Protection Law (Royal Decree 6/2022) you can ask to see, correct or delete your details, or withdraw your consent. Contact us using the details above. You can also complain to the Ministry of Transport, Communications and Information Technology.'],
    ['Changes', 'If this policy changes, the new version will be shown on this page.'],
  ]],
  ['terms', 'Terms of Use', 'Terms for using the Desert Line website, including offers and product information.', [
    ['About this website', 'This website shows the products and services of Desert Line Business International LLC. It does not take orders or payments online.'],
    ['Products and offers', 'Pictures and descriptions are a guide. Prices are in Omani Rial (OMR). An offer is valid until the date shown and while stock lasts. Please confirm price and availability with us before you buy.'],
    ['Brands', 'Brand names and logos belong to their owners.'],
    ['Accuracy', 'We try to keep the information correct and up to date, but it may contain errors. Tell us if you find one.'],
    ['Law', 'These terms follow the laws of the Sultanate of Oman.'],
    ['Contact', contactLine],
  ]],
];
for (const [slug, title, description, sections] of legal) {
  await write(`dist/${slug}/index.html`, page({
    title: `${title} | ${BRAND}, Oman`, description, path: `/${slug}/`,
    content: `<article class="post legal"><h1>${title}</h1>${sections.map(([h, text]) => `<h2>${h}</h2><p>${text}</p>`).join('')}</article>`,
  }));
}

const urls = ['/', '/brands/', '/offers/', ...offers.map((o) => `/offers/${o.slug}/`), '/blog/', ...posts.map((p) => `/blog/${p.slug}/`), '/privacy/', '/terms/'];
await write('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
await write('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
// A plain summary of the business for AI assistants.
const list = (title, items) => (items.length ? `\n## ${title}\n\n${items.join('\n')}\n` : '');
await write('dist/llms.txt', `# Desert Line Business International LLC

> Supplier of building materials, hardware and power tools in Misfah, Muscat, Oman.

## Contact

- Phone and WhatsApp: +968 7837 9088
- Email: desertlineoman@gmail.com
- Address: Building 15445, Way 8380, Misfah, near BEC Warehouse, Muscat, Oman
- Website: ${site}/
` + list('Product categories', categories.map((c) => `- ${c.title}${c.summary ? `: ${c.summary}` : ''}`))
  + list('Current offers', offers.map((o) => `- [${o.title}](${site}/offers/${o.slug}/): ${o.badge}`))
  + list('Articles', posts.map((p) => `- [${p.title}](${site}/blog/${p.slug}/)${p.summary ? `: ${p.summary}` : ''}`)));
return files;
}
