import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'brand',
  title: 'Brand',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Brand name', type: 'string', validation: (r) => r.required().error('Brand name is empty. Type the name.') }),
    defineField({ name: 'logo', type: 'image', description: 'A logo on a white or clear background looks best.', validation: (r) => r.custom((v) => (v?.asset ? true : 'Logo is missing. Upload the logo.')) }),
    defineField({ name: 'order', title: 'Position (1 shows first)', type: 'number' }),
  ],
  orderings: [{ title: 'Position', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', media: 'logo' } },
})
