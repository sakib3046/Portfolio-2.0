import {CaseIcon} from '@sanity/icons/Case'
import {defineField, defineType} from 'sanity'

export const project = defineType({
  name: 'project',
  title: 'Case study',
  type: 'document',
  icon: CaseIcon,
  groups: [
    {name: 'basics', title: 'Basics', default: true},
    {name: 'story', title: 'Marketing story'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'basics', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      title: 'Page address',
      type: 'slug',
      group: 'basics',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      description: 'One or two sentences: the problem and what changed.',
      type: 'text',
      rows: 3,
      group: 'basics',
      validation: (rule) => rule.max(200).warning('Shorter summaries read better in the project list.'),
    }),
    defineField({
      name: 'category',
      type: 'string',
      group: 'basics',
      options: {list: ['Campaign', 'Video', 'Design', 'Motion', 'Photo'], layout: 'radio'},
    }),
    defineField({
      name: 'role',
      title: 'My part',
      description: 'What you did yourself, for example: strategy, direction and edit.',
      type: 'string',
      group: 'basics',
    }),
    defineField({
      name: 'cover',
      type: 'image',
      group: 'basics',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Image description',
          description: 'Describes the image for people who cannot see it.',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Date',
      description: 'Newest shows first.',
      type: 'date',
      group: 'basics',
    }),
    defineField({name: 'problem', description: 'What did the business need?', type: 'text', group: 'story'}),
    defineField({name: 'insight', description: 'What did you learn about customers and competitors?', type: 'text', group: 'story'}),
    defineField({name: 'strategy', description: 'Who, what message, which channels, and why?', type: 'text', group: 'story'}),
    defineField({name: 'result', description: 'What changed, compared with before? Say when a number is an estimate.', type: 'text', group: 'story'}),
    defineField({name: 'lesson', description: 'What would you do differently?', type: 'text', group: 'story'}),
  ],
  orderings: [{name: 'newest', title: 'Newest', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'category', media: 'cover'}},
})
