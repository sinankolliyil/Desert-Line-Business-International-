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
    r.required().custom((v) => !v?.current || /^[a-z0-9-]+$/.test(v.current) || 'Use lowercase letters, numbers and hyphens'),
})

export const imageField = defineField({
  name: 'image',
  title: 'Picture',
  type: 'image',
  options: { hotspot: true },
  fields: [defineField({ name: 'alt', title: 'Describe the picture (for Google)', type: 'string' })],
  validation: (r) => r.required(),
})
