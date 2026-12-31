"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatDate } from "@/lib/format";
import type { POSTS_QUERY_RESULT } from "../../sanity.types";
import { BottleCover } from "./bottle-cover";
import { Filters } from "./filters";

type Props = { posts: POSTS_QUERY_RESULT; filterable?: boolean };

/** With `filterable`, the first post is shown large, as on the blog page. */
export function PostGrid({ posts, filterable }: Props) {
  const [topic, setTopic] = useState("All");
  const topics = [...new Set(posts.flatMap((post) => post.topic ?? []))];
  const shown = posts.filter((post) => topic === "All" || post.topic === topic);

  return (
    <>
      {filterable && <Filters label="Filter posts by topic" options={topics} value={topic} onChange={setTopic} />}
      <ul className="posts" data-lead={filterable}>
        {shown.map((post) => (
          <li key={post._id}>
            <Link href={`/blog/${post.slug}`}>
              <div className="post-cover">
                {post.cover?.url
                  ? <Image src={post.cover.url} alt={post.cover.alt ?? ""} fill sizes="(max-width: 700px) 100vw, 720px" />
                  : <BottleCover topic={post.topic} kind={post.kind} />}
              </div>
              <div>
                <p className="soft">{[post.topic, `${post.minutes} min read`].filter(Boolean).join(", ")}</p>
                <h3>{post.title}</h3>
                {post.excerpt && <p>{post.excerpt}</p>}
                {filterable && <p className="soft">{formatDate(post.publishedAt)}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
