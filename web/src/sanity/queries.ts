import { defineQuery } from "next-sanity";

const PROJECT_CARD = `_id, title, "slug": slug.current, summary, category, "cover": cover{ alt, "url": asset->url }`;
// Around 1,100 characters take a minute to read.
const POST_CARD = `_id, title, "slug": slug.current, kind, excerpt, topic, publishedAt,
  "cover": cover{ alt, "url": asset->url },
  "minutes": math::max([1, round(length(pt::text(body)) / 1100)])`;
const PICTURE = `alt, "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height`;

/** Name and contact details, used by the menu, footer and page titles. */
export const SITE_QUERY = defineQuery(`*[_id == "siteSettings"][0]{
  name, role, intro, email, whatsapp, "socials": socials[]{ _key, label, url }
}`);

export const HOME_QUERY = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{
    name, headline, intro, about, reelUrl, whatsapp,
    "cv": cv.asset->url,
    "portrait": portrait{ alt, "url": asset->url },
    skills, tools, languages,
    "education": education[]{ _key, title, place, detail },
    "services": services[]{ _key, title, covers, benefit },
    "certificates": certificates[]{ _key, title, issuer, year, url }
  },
  "projects": *[_type == "project" && defined(slug.current) && featured == true] | order(publishedAt desc, _id desc)[0...5]{ ${PROJECT_CARD} },
  "experience": *[_type == "experience" && defined(start) && defined(engagement)] | order(start desc){
    _id, organisation, "logo": logo.asset->url, role, engagement, place, start, end, yearsOnly, summary, url
  },
  "testimonials": *[_type == "testimonial"] | order(_createdAt desc){ _id, quote, name, role },
  "analysis": *[_type == "post" && kind == "analysis" && defined(slug.current)] | order(publishedAt desc)[0...3]{ ${POST_CARD} },
  "posts": *[_type == "post" && kind != "analysis" && defined(slug.current)] | order(publishedAt desc)[0...3]{ ${POST_CARD} }
}`);

export const PROJECTS_QUERY = defineQuery(
  `*[_type == "project" && defined(slug.current)] | order(featured desc, publishedAt desc, _id desc){ ${PROJECT_CARD}, featured }`,
);

export const PROJECT_QUERY = defineQuery(
  `*[_type == "project" && slug.current == $slug][0]{
    title, summary, category, client, role, tools, link, videoUrl, "video": videoFile.asset->url,
    problem, insight, strategy, result, lesson,
    "cover": cover{ ${PICTURE} },
    "gallery": gallery[]{ _key, caption, ${PICTURE} }
  }`,
);

export const CERTIFICATES_QUERY = defineQuery(`*[_id == "siteSettings"][0]{
  "certificates": certificates[]{ _key, title, issuer, year, learned, url, "image": image{ "url": asset->url } },
  "education": education[]{ _key, title, place, detail }
}`);

export const POSTS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(publishedAt desc, _createdAt desc, _id asc){ ${POST_CARD} }`,
);

export const POST_QUERY = defineQuery(
  `*[_type == "post" && slug.current == $slug][0]{
    ${POST_CARD},
    body[]{ ..., _type == "image" => { ${PICTURE} } }
  }`,
);
