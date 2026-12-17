// Writes categories.ndjson from the categories now on the website, for a one-time import into Sanity.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const html = readFileSync('../index.html', 'utf8')
const script = readFileSync('../script.js', 'utf8')
const start = script.indexOf('let productsData = {')
const data = new Function(script.slice(start, script.indexOf('\n    };', start) + 7) + 'return productsData')()
const text = (s) => s.replaceAll('&amp;', '&').trim()

const cards = [...html.matchAll(/class="product-desc">([^<]*)<\/p>\s*<button[^>]*data-product="([^"]+)"/g)]
const rows = cards.map(([, summary, key], i) => ({
  _id: `category-${key}`,
  _type: 'category',
  title: data[key].title,
  slug: { _type: 'slug', current: key },
  summary: text(summary),
  description: data[key].desc,
  order: i + 1,
  image: { _type: 'image', alt: data[key].title, _sanityAsset: `image@${pathToFileURL(resolve('..', data[key].image))}` },
}))
writeFileSync('categories.ndjson', rows.map((r) => JSON.stringify(r)).join('\n') + '\n')
console.log(`${rows.length} categories written to categories.ndjson`)
