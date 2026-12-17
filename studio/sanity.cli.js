import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  studioHost: 'desertline-blog',
  deployment: { appId: 'jkhl1p5uf5z847xnjnwtsw73' },
  api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'rbp0jlmu', dataset: 'production' },
})
