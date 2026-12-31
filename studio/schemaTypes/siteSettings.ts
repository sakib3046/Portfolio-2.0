import {CogIcon} from '@sanity/icons/Cog'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'intro', title: 'Introduction', default: true},
    {name: 'about', title: 'About'},
    {name: 'certificates', title: 'Certificates'},
    {name: 'services', title: 'Services'},
    {name: 'contact', title: 'Contact'},
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Your name',
      type: 'string',
      group: 'intro',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'role', title: 'Your current title', type: 'string', group: 'intro'}),
    defineField({name: 'headline', title: 'Homepage headline', type: 'string', group: 'intro'}),
    defineField({name: 'intro', title: 'Homepage introduction', type: 'text', rows: 3, group: 'intro'}),
    defineField({
      name: 'reelUrl',
      title: 'Showreel link',
      description: 'A YouTube or Vimeo link. The showreel section stays hidden until you add one.',
      type: 'url',
      group: 'intro',
    }),
    defineField({name: 'about', title: 'About you', type: 'text', rows: 6, group: 'about'}),
    defineField({
      name: 'portrait',
      type: 'image',
      group: 'about',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Image description', type: 'string'})],
    }),
    defineField({
      name: 'cv',
      title: 'CV (PDF)',
      description: 'Anyone can download this, so leave out your home address and ID numbers.',
      type: 'file',
      group: 'about',
      options: {accept: 'application/pdf'},
    }),
    defineField({
      name: 'education',
      description: 'Newest first.',
      type: 'array',
      group: 'about',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'school',
          fields: [
            defineField({name: 'title', title: 'Degree or certificate', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'place', title: 'School or university', type: 'string'}),
            defineField({name: 'detail', title: 'Year and grade', type: 'string'}),
          ],
          preview: {select: {title: 'title', subtitle: 'place'}},
        }),
      ],
    }),
    defineField({name: 'skills', type: 'array', group: 'about', of: [defineArrayMember({type: 'string'})], options: {layout: 'tags'}}),
    defineField({name: 'tools', title: 'Software', type: 'array', group: 'about', of: [defineArrayMember({type: 'string'})], options: {layout: 'tags'}}),
    defineField({name: 'languages', type: 'array', group: 'about', of: [defineArrayMember({type: 'string'})], options: {layout: 'tags'}}),
    defineField({
      name: 'certificates',
      description: 'Drag to change the order. They show on the Certificates page and in short on the homepage.',
      type: 'array',
      group: 'certificates',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'certificate',
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'issuer', title: 'Given by', type: 'string'}),
            defineField({name: 'year', type: 'number'}),
            defineField({
              name: 'learned',
              title: 'What you took from it',
              description: 'One or two sentences.',
              type: 'text',
              rows: 3,
            }),
            defineField({
              name: 'image',
              title: 'Picture of the certificate',
              description: 'Anyone can see this, so hide ID numbers and your home address.',
              type: 'image',
            }),
            defineField({name: 'url', title: 'Proof link', description: 'For example the Credly or course page.', type: 'url'}),
          ],
          preview: {select: {title: 'title', subtitle: 'issuer', media: 'image'}},
        }),
      ],
    }),
    defineField({
      name: 'services',
      description: 'Leave empty to use the standard list.',
      type: 'array',
      group: 'services',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'service',
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'covers', title: 'What it covers', type: 'string'}),
            defineField({name: 'benefit', title: 'What the client gets', type: 'string'}),
          ],
          preview: {select: {title: 'title', subtitle: 'covers'}},
        }),
      ],
    }),
    defineField({
      name: 'email',
      title: 'Public email',
      type: 'string',
      group: 'contact',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp number',
      description: 'With country code, for example +15550100.',
      type: 'string',
      group: 'contact',
      validation: (rule) =>
        rule.regex(/^\+[\d\s-]{7,20}$/, {name: 'phone number with country code'}),
    }),
    defineField({
      name: 'socials',
      title: 'Social links',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'social',
          fields: [
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'url', type: 'url', validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'label', subtitle: 'url'}},
        }),
      ],
    }),
  ],
  preview: {select: {title: 'name'}, prepare: ({title}) => ({title: 'Site settings', subtitle: title})},
})
