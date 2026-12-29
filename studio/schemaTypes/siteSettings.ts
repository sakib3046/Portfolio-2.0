import {CogIcon} from '@sanity/icons/Cog'
import {defineField, defineType} from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({name: 'name', title: 'Your name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'role', title: 'Your current title', type: 'string'}),
    defineField({name: 'headline', title: 'Homepage headline', type: 'string'}),
    defineField({name: 'intro', title: 'Homepage introduction', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'name'}, prepare: ({title}) => ({title: 'Site settings', subtitle: title})},
})
