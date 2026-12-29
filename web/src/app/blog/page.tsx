import type { Metadata } from "next";
import Link from "next/link";
import { PostList } from "@/components/post-list";
import { client } from "@/sanity/client";
import { POSTS_QUERY } from "@/sanity/queries";

export const metadata: Metadata = { title: "Blog" };

export default async function Blog() {
  const posts = await client.fetch(POSTS_QUERY);
  return (
    <main className="band">
      <Link href="/" className="font-semibold underline">Back to home</Link>
      <h1 className="mt-8 mb-12">Blog</h1>
      {posts.length ? <PostList posts={posts} /> : <p>The first post is on its way.</p>}
    </main>
  );
}
