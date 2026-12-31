import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      title: 'Page address',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Where it appears',
      description: '"How I think" is for marketing analysis, such as a competitor comparison or campaign review.',
      type: 'string',
      options: {
        list: [
          {title: 'Blog', value: 'blog'},
          {title: 'How I think', value: 'analysis'},
        ],
        layout: 'radio',
      },
      initialValue: 'blog',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'excerpt', description: 'Shown in the post list and in search results.', type: 'text', rows: 3}),
    defineField({
      name: 'topic',
      type: 'string',
      options: {list: ['Marketing', 'Planning', 'Leadership', 'Video', 'Design', 'Photography'], layout: 'radio'},
    }),
    defineField({
      name: 'cover',
      description: 'Optional. Without one, the post gets a drawing that matches its topic.',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Image description', type: 'string'})],
    }),
    defineField({name: 'publishedAt', title: 'Date', type: 'date', validation: (rule) => rule.required()}),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({type: 'block'}),
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [defineField({name: 'alt', title: 'Image description', type: 'string'})],
        }),
      ],
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'topic', media: 'cover'}},
})
