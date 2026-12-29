import {CogIcon} from '@sanity/icons/Cog'
import type {StructureResolver} from 'sanity/structure'

// Site settings is a single document, so it opens directly instead of as a list.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.documentTypeListItem('project').title('Case studies'),
      S.documentTypeListItem('experience').title('Experience'),
      S.documentTypeListItem('post').title('Posts'),
      S.documentTypeListItem('testimonial').title('Testimonials'),
      S.divider(),
      S.listItem()
        .title('Site settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    ])
