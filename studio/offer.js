import { defineField, defineType } from 'sanity'
import { slugField, imageField } from './fields.js'

export default defineType({
  name: 'offer',
  title: 'Offer',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Product name', type: 'string', validation: (r) => r.required().error('Product name is empty. Type the name.') }),
    slugField,
    defineField({ name: 'category', type: 'reference', to: [{ type: 'category' }] }),
    imageField,
    defineField({
      name: 'gallery',
      title: 'More pictures (shown as small pictures under the main one)',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'What is in the picture?', description: 'Helps people find it on Google. Example: yellow safety helmet.', type: 'string' })] }],
      options: { layout: 'grid' },
      validation: (r) => r.max(6).error('Too many pictures. Keep 6 or fewer.'),
    }),
    defineField({ name: 'badge', title: 'Discount label (for example 20% OFF)', type: 'string', validation: (r) => [r.required().error('Discount label is empty. Example: 20% OFF'), r.max(20).error('Discount label is too long. Keep it under 20 characters.')] }),
    defineField({ name: 'oldPrice', title: 'Old price in OMR (optional)', type: 'number', validation: (r) => r.positive().error('Old price must be more than 0, or leave it empty.') }),
    defineField({ name: 'offerPrice', title: 'Offer price in OMR (optional)', type: 'number', validation: (r) => r.positive().error('Offer price must be more than 0, or leave it empty.') }),
    defineField({ name: 'summary', title: 'Short summary', description: 'The small text people see under your link in Google search. 1–2 lines.', type: 'string', validation: (r) => r.max(160).error('Short summary is too long. Keep it under 160 characters.') }),
    defineField({ name: 'description', type: 'text', rows: 4 }),
    defineField({ name: 'details', title: 'Key details (one per line)', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'startDate', title: 'Starts on (optional)', type: 'date' }),
    defineField({ name: 'endDate', title: 'Ends on', type: 'date', validation: (r) => r.required().error('End date is empty. Pick the last day of the offer.') }),
  ],
  preview: { select: { title: 'title', subtitle: 'badge', media: 'image' } },
})
