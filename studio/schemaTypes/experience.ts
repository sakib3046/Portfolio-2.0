import {ClockIcon} from '@sanity/icons/Clock'
import {defineField, defineType} from 'sanity'

export const experience = defineType({
  name: 'experience',
  title: 'Experience',
  type: 'document',
  icon: ClockIcon,
  description: 'Add one entry per job or client. Overlapping dates are fine: the timeline stacks them.',
  fields: [
    defineField({
      name: 'organisation',
      title: 'Company or client',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Company logo',
      description: 'Optional. A square PNG or JPG works best (not SVG). Without one, the timeline shows the first letter of the name.',
      type: 'image',
    }),
    defineField({name: 'role', title: 'Your role', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'engagement',
      title: 'Type of work',
      type: 'string',
      options: {
        list: ['Full-time', 'Own business', 'Part-time', 'Contract', 'Hybrid', 'Remote/Freelance', 'Internship'],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'place',
      title: 'Where you worked',
      type: 'string',
      options: {list: ['On-site', 'Remote', 'Hybrid'], layout: 'radio'},
    }),
    defineField({
      name: 'start',
      title: 'Start date',
      description: 'Only the month and year are shown.',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'end',
      title: 'End date',
      description: 'Leave empty if you still work here.',
      type: 'date',
      validation: (rule) => rule.min(rule.valueOfField('start')).error('The end date is before the start date.'),
    }),
    defineField({
      name: 'yearsOnly',
      title: 'I only know the years',
      description: 'Shows "2024" instead of months. Use any month in that year for the dates above.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'summary',
      title: 'What you did and what changed',
      type: 'text',
      rows: 4,
    }),
    defineField({name: 'url', title: 'Website', type: 'url'}),
  ],
  orderings: [{name: 'newest', title: 'Newest', by: [{field: 'start', direction: 'desc'}]}],
  preview: {
    select: {title: 'organisation', role: 'role', engagement: 'engagement', media: 'logo'},
    prepare: ({title, role, engagement, media}) => ({
      title,
      media,
      subtitle: [role, engagement].filter(Boolean).join(', '),
    }),
  },
})
