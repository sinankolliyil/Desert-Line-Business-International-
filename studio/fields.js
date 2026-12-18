import { defineField } from 'sanity'

export const slugField = defineField({
  name: 'slug',
  title: 'Web address (click Generate)',
  type: 'slug',
  options: {
    source: 'title',
    slugify: (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80),
  },
  validation: (r) =>
    r.custom((v) => {
      if (!v?.current) return 'Web address is empty. Click the "Generate" button.'
      return /^[a-z0-9-]+$/.test(v.current) || 'Web address can only have small letters, numbers and hyphens. Click "Generate".'
    }),
})

export const imageField = defineField({
  name: 'image',
  title: 'Picture',
  type: 'image',
  options: { hotspot: true },
  fields: [defineField({ name: 'alt', title: 'What is in the picture?', description: 'Helps people find it on Google. Example: yellow safety helmet.', type: 'string' })],
  validation: (r) => r.custom((v) => (v?.asset ? true : 'Picture is missing. Upload a picture.')),
})
