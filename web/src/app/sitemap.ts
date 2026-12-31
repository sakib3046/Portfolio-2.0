import type { MetadataRoute } from "next";
import { client } from "@/sanity/client";
import { POSTS_QUERY, PROJECTS_QUERY } from "@/sanity/queries";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([client.fetch(PROJECTS_QUERY), client.fetch(POSTS_QUERY)]);
  return [
    "", "/work", "/certificates", "/blog",
    ...projects.map(({ slug }) => `/work/${slug}`),
    ...posts.map(({ slug }) => `/blog/${slug}`),
  ].map((path) => ({ url: `${process.env.NEXT_PUBLIC_SITE_URL}${path}` }));
}
