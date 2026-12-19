import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import post from './post.js'
import offer from './offer.js'
import category from './category.js'
import brand from './brand.js'
import { jumpToError } from './publish.js'

export default defineConfig({
  name: 'default',
  title: 'Desert Line',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'rbp0jlmu',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list().title('Content').items([
          S.documentTypeListItem('post').title('Blog'),
          S.documentTypeListItem('offer').title('Offers'),
          S.documentTypeListItem('category').title('Products'),
          S.documentTypeListItem('brand').title('Brands'),
        ]),
    }),
  ],
  schema: { types: [post, offer, category, brand] },
  document: {
    actions: (actions) => actions.map((a) => (a.action === 'publish' ? jumpToError(a) : a)),
  },
})
