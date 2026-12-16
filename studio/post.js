import { defineField, defineType } from 'sanity'

const altText = defineField({ name: 'alt', title: 'Describe the picture (for Google)', type: 'string' })

export default defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Web address (click Generate)',
      type: 'slug',
      options: {
        source: 'title',
        slugify: (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80),
      },
      validation: (r) =>
        r.required().custom((v) => !v?.current || /^[a-z0-9-]+$/.test(v.current) || 'Use lowercase letters, numbers and hyphens'),
    }),
    defineField({ name: 'publishedAt', title: 'Publish date', type: 'datetime', initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'Short summary (shown in Google)', type: 'text', rows: 3, validation: (r) => r.required().max(160) }),
    defineField({ name: 'cover', title: 'Cover picture', type: 'image', options: { hotspot: true }, fields: [altText] }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }, { type: 'image', fields: [altText] }] }),
  ],
})
