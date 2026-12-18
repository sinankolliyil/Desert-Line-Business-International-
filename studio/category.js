import { defineField, defineType } from 'sanity'
import { slugField, imageField } from './fields.js'

export default defineType({
  name: 'category',
  title: 'Product category',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required().error('Title is empty. Type the category name.') }),
    slugField,
    imageField,
    defineField({ name: 'summary', title: 'Short text on the card', type: 'text', rows: 3, validation: (r) => r.required().error('Short text is empty. Write 1–2 lines for the card.') }),
    defineField({ name: 'description', title: 'Longer text in the popup', type: 'text', rows: 5 }),
    defineField({ name: 'order', title: 'Position on the page (1 shows first)', type: 'number' }),
  ],
  orderings: [{ title: 'Page order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', media: 'image' } },
})
