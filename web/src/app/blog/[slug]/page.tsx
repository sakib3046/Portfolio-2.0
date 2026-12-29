import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";
import { client } from "@/sanity/client";
import { POST_QUERY, POSTS_QUERY } from "@/sanity/queries";
import type { POST_QUERY_RESULT } from "../../../../sanity.types";

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await client.fetch(POSTS_QUERY);
  const params = posts.flatMap(({ slug }) => (slug ? [{ slug }] : []));
  // A static export fails without at least one path. See work/[slug].
  return params.length ? params : [{ slug: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await client.fetch(POST_QUERY, { slug: (await params).slug });
  return { title: post?.title ?? undefined, description: post?.excerpt ?? undefined };
}

type Block = NonNullable<NonNullable<POST_QUERY_RESULT>["body"]>[number];
type ImageBlock = Extract<Block, { _type: "image" }>;

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await client.fetch(POST_QUERY, { slug: (await params).slug });
  if (!post) notFound();

  return (
    <main className="band">
      <article className="mx-auto max-w-3xl">
        <Link href="/blog" className="font-semibold underline">All posts</Link>
        <h1 className="mt-8">{post.title}</h1>
        <p className="soft mt-4">{[post.topic, formatDate(post.publishedAt)].filter(Boolean).join(", ")}</p>
        {post.body && (
          <div className="prose-body">
            <PortableText value={post.body} components={{
              types: {
                image: ({ value }: { value: ImageBlock }) =>
                  value.url && value.width && value.height ? (
                    <Image src={value.url} alt={value.alt ?? ""} width={value.width} height={value.height}
                      sizes="(max-width: 768px) 100vw, 768px" className="h-auto w-full" />
                  ) : null,
              },
            }} />
          </div>
        )}
      </article>
    </main>
  );
}
