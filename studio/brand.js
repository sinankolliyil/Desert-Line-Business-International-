import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'brand',
  title: 'Brand',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Brand name', type: 'string', validation: (r) => r.required().error('Brand name is empty. Type the name.') }),
    defineField({ name: 'logo', type: 'image', description: 'A logo on a white or clear background looks best.', validation: (r) => r.custom((v) => (v?.asset ? true : 'Logo is missing. Upload the logo.')) }),
    defineField({
      name: 'order',
      title: 'Position (1 shows first)',
      type: 'number',
      description: 'Each brand needs its own number. Leave empty to show after the numbered ones.',
      validation: (r) => r.custom(async (value, context) => {
        if (value === undefined) return true
        if (!Number.isInteger(value) || value < 1) return 'Use a whole number: 1, 2, 3 and so on.'
        const id = context.document._id.replace(/^drafts\./, '')
        const other = await context.getClient({ apiVersion: '2025-02-19' }).withConfig({ perspective: 'drafts' })
          .fetch('*[_type == "brand" && order == $value && _id != $id][0].name', { value, id })
        return other === null ? true : `Position ${value} is already used by "${other}". Choose another number.`
      }),
    }),
  ],
  orderings: [{ title: 'Position', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', media: 'logo' } },
})
