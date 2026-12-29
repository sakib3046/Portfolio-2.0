import { defineQuery } from "next-sanity";

export const SETTINGS_QUERY = defineQuery(
  `*[_id == "siteSettings"][0]{ name, role, headline, intro }`,
);

export const HOME_QUERY = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{
    name, role, headline, intro, about, reelUrl, email, whatsapp,
    "cv": cv.asset->url,
    "portrait": portrait{ alt, "url": asset->url },
    skills, tools, languages,
    "education": education[]{ _key, title, place, detail },
    "services": services[]{ _key, title, covers, benefit },
    "certificates": certificates[]{ _key, title, issuer, year, url },
    "socials": socials[]{ _key, label, url }
  },
  "projects": *[_type == "project" && defined(slug.current)] | order(publishedAt desc){
    _id, title, "slug": slug.current, summary, category, role,
    "cover": cover{ alt, "url": asset->url }
  },
  "experience": *[_type == "experience" && defined(start) && defined(engagement)] | order(start desc){
    _id, organisation, role, engagement, place, start, end, yearsOnly, summary, url
  },
  "testimonials": *[_type == "testimonial"] | order(_createdAt desc){ _id, quote, name, role },
  "analysis": *[_type == "post" && kind == "analysis" && defined(slug.current)] | order(publishedAt desc)[0...3]{
    _id, title, "slug": slug.current, excerpt, topic, publishedAt
  },
  "posts": *[_type == "post" && kind != "analysis" && defined(slug.current)] | order(publishedAt desc)[0...3]{
    _id, title, "slug": slug.current, excerpt, topic, publishedAt
  }
}`);

export const PROJECT_SLUGS_QUERY = defineQuery(
  `*[_type == "project" && defined(slug.current)]{ "slug": slug.current }`,
);

export const PROJECT_QUERY = defineQuery(
  `*[_type == "project" && slug.current == $slug][0]{
    _id, title, summary, category, role, problem, insight, strategy, result, lesson,
    "cover": cover{ alt, "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }
  }`,
);

export const POSTS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
    _id, title, "slug": slug.current, excerpt, topic, publishedAt
  }`,
);

export const POST_QUERY = defineQuery(
  `*[_type == "post" && slug.current == $slug][0]{
    _id, title, excerpt, topic, publishedAt,
    body[]{
      ...,
      _type == "image" => {
        alt, "url": asset->url,
        "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height
      }
    }
  }`,
);
