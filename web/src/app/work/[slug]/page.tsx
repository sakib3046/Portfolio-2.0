import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { client } from "@/sanity/client";
import { PROJECT_QUERY, PROJECT_SLUGS_QUERY } from "@/sanity/queries";

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await client.fetch(PROJECT_SLUGS_QUERY);
  const params = projects.flatMap(({ slug }) => (slug ? [{ slug }] : []));
  // A static export fails without at least one path, so until the first case
  // study is published, build one that resolves to the 404 page.
  return params.length ? params : [{ slug: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await client.fetch(PROJECT_QUERY, { slug: (await params).slug });
  return { title: project?.title ?? undefined, description: project?.summary ?? undefined };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const project = await client.fetch(PROJECT_QUERY, { slug: (await params).slug });
  if (!project) notFound();

  const story = [
    ["Problem", project.problem],
    ["Insight", project.insight],
    ["Strategy", project.strategy],
    ["Result", project.result],
    ["Lesson", project.lesson],
  ].filter(([, text]) => text);
  const cover = project.cover;

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/" className="font-semibold underline">Back to home</Link>
      <h1 className="mt-8 text-4xl font-bold tracking-tight sm:text-6xl">{project.title}</h1>
      {project.summary && <p className="mt-4 text-xl">{project.summary}</p>}
      {project.role && <p className="mt-2">My part: {project.role}</p>}
      {cover?.url && cover.width && cover.height && (
        <Image src={cover.url} alt={cover.alt ?? ""} width={cover.width} height={cover.height}
          sizes="(max-width: 896px) 100vw, 896px" className="mt-8 h-auto w-full" priority />
      )}
      {story.map(([label, text]) => (
        <section key={label} className="mt-10">
          <h2 className="text-2xl font-bold">{label}</h2>
          <p className="mt-2 max-w-prose whitespace-pre-line text-lg">{text}</p>
        </section>
      ))}
    </main>
  );
}
