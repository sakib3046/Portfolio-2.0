import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BottleCover } from "@/components/bottle-cover";
import { PostGrid } from "@/components/post-grid";
import { SiteNav } from "@/components/site-nav";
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
  if (!post) return {};
  const cover = post.cover?.url;
  return {
    title: post.title ?? undefined,
    description: post.excerpt ?? undefined,
    openGraph: {
      type: "article", title: post.title ?? undefined, description: post.excerpt ?? undefined,
      publishedTime: post.publishedAt ?? undefined, images: cover ? [`${cover}?w=1200&h=630&fit=crop&fm=jpg`] : [],
    },
  };
}

type Block = NonNullable<NonNullable<POST_QUERY_RESULT>["body"]>[number];
type ImageBlock = Extract<Block, { _type: "image" }>;

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, all] = await Promise.all([client.fetch(POST_QUERY, { slug }), client.fetch(POSTS_QUERY)]);
  if (!post) notFound();

  // Same topic first, then the newest.
  const others = all.filter((other) => other.slug !== slug);
  const more = [...new Set([...others.filter(({ topic }) => topic === post.topic), ...others])].slice(0, 2);

  return (
    <>
      <header className="page-hero" data-tone="sun">
        <SiteNav current="/blog" />
        <div className="post-head">
          <p className="crumb"><Link href="/blog">All posts</Link></p>
          <h1>{post.title}</h1>
          <p>{[post.topic, `${post.minutes} min read`, formatDate(post.publishedAt)].filter(Boolean).join(", ")}</p>
        </div>
        <div className="post-banner">
          {post.cover?.url
            ? <Image src={post.cover.url} alt={post.cover.alt ?? ""} fill sizes="100vw" priority />
            : <BottleCover topic={post.topic} kind={post.kind} />}
        </div>
      </header>

      <main>
        <article className="band">
          <div className="prose-body">
            {post.excerpt && <p className="lead">{post.excerpt}</p>}
            {post.body && (
              <PortableText value={post.body} components={{
                types: {
                  image: ({ value }: { value: ImageBlock }) =>
                    value.url && value.width && value.height ? (
                      <Image src={value.url} alt={value.alt ?? ""} width={value.width} height={value.height}
                        sizes="(max-width: 768px) 100vw, 768px" />
                    ) : null,
                },
              }} />
            )}
          </div>
        </article>

        {more.length > 0 && (
          <section className="band tint">
            <div className="band-head"><h2>Keep reading</h2><Link href="/blog" className="btn line">All posts</Link></div>
            <PostGrid posts={more} />
          </section>
        )}
      </main>
    </>
  );
}
