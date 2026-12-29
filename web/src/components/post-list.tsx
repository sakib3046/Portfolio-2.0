import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { POSTS_QUERY_RESULT } from "../../sanity.types";

export function PostList({ posts }: { posts: POSTS_QUERY_RESULT }) {
  return (
    <ul className="posts">
      {posts.map((post) => (
        <li key={post._id}>
          <Link href={`/blog/${post.slug}`}>
            <h3>{post.title}</h3>
            {post.excerpt && <p>{post.excerpt}</p>}
            <p className="soft">{[post.topic, formatDate(post.publishedAt)].filter(Boolean).join(", ")}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
