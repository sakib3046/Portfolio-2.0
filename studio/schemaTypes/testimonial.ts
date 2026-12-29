import {CommentIcon} from '@sanity/icons/Comment'
import {defineField, defineType} from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'quote',
      description: 'Their own words. Only publish it with their permission.',
      type: 'text',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'role', title: 'Role and company', type: 'string'}),
  ],
  preview: {select: {title: 'name', subtitle: 'role'}},
})
