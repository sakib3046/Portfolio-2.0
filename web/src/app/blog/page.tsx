import type { Metadata } from "next";
import { PostGrid } from "@/components/post-grid";
import { SiteNav } from "@/components/site-nav";
import { client } from "@/sanity/client";
import { POSTS_QUERY } from "@/sanity/queries";

export const metadata: Metadata = {
  title: "Blog",
  description: "Short, practical posts on marketing, planning and design.",
};

export default async function Blog() {
  const posts = await client.fetch(POSTS_QUERY);
  return (
    <>
      <header className="page-hero" data-tone="sun">
        <SiteNav current="/blog" />
        <div className="hero-text">
          <h1>Notes from both sides of the brief</h1>
          <p>Short, practical posts on planning the marketing and making the work.</p>
        </div>
      </header>
      <main className="band">
        {posts.length ? <PostGrid posts={posts} filterable /> : <p className="text-xl">The first post is on its way.</p>}
      </main>
    </>
  );
}
