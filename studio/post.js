import { defineField, defineType } from 'sanity'

const altText = defineField({ name: 'alt', title: 'What is in the picture?', description: 'Helps people find it on Google. Example: yellow safety helmet.', type: 'string' })

export default defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required().error('Title is empty. Type the title of the post.') }),
    defineField({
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
    }),
    defineField({ name: 'publishedAt', title: 'Publish date', type: 'datetime', initialValue: () => new Date().toISOString(), validation: (r) => r.required().error('Publish date is empty. Pick a date.') }),
    defineField({ name: 'summary', title: 'Short summary', description: 'The small text people see under your link in Google search. 1–2 lines.', type: 'text', rows: 3, validation: (r) => [r.required().error('Short summary is empty. Write 1–2 lines.'), r.max(160).error('Short summary is too long. Keep it under 160 characters.')] }),
    defineField({ name: 'cover', title: 'Cover picture', type: 'image', options: { hotspot: true }, fields: [altText] }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }, { type: 'image', fields: [altText] }] }),
  ],
})
