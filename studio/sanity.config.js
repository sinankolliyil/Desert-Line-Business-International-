import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import post from './post.js'

export default defineConfig({
  name: 'default',
  title: 'Desert Line Blog',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: 'production',
  plugins: [structureTool()],
  schema: { types: [post] },
})
