import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site-nav";
import { videoEmbed } from "@/lib/format";
import { client } from "@/sanity/client";
import { PROJECT_QUERY, PROJECTS_QUERY } from "@/sanity/queries";

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await client.fetch(PROJECTS_QUERY);
  const params = projects.flatMap(({ slug }) => (slug ? [{ slug }] : []));
  // A static export fails without at least one path, so until the first
  // project is published, build one that resolves to the 404 page.
  return params.length ? params : [{ slug: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await client.fetch(PROJECT_QUERY, { slug: (await params).slug });
  if (!project) return {};
  const cover = project.cover?.url;
  return {
    title: project.title ?? undefined,
    description: project.summary ?? undefined,
    openGraph: { title: project.title ?? undefined, description: project.summary ?? undefined, images: cover ? [`${cover}?w=1200&h=630&fit=crop&fm=jpg`] : [] },
  };
}

type Picture = { alt: string | null; url: string | null; width: number | null; height: number | null };

function Picture({ picture, sizes, priority }: { picture: Picture; sizes: string; priority?: boolean }) {
  if (!picture.url || !picture.width || !picture.height) return null;
  return <Image src={picture.url} alt={picture.alt ?? ""} width={picture.width} height={picture.height} sizes={sizes} priority={priority} />;
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([client.fetch(PROJECT_QUERY, { slug }), client.fetch(PROJECTS_QUERY)]);
  if (!project) notFound();

  const next = all[(all.findIndex((other) => other.slug === slug) + 1) % all.length];
  const embed = videoEmbed(project.videoUrl);
  const gallery = project.gallery ?? [];
  const facts = [
    ["Client", project.client],
    ["My part", project.role],
    ["Made with", project.tools?.length ? new Intl.ListFormat("en").format(project.tools) : null],
  ].filter(([, text]) => text);
  const story = [
    ["Problem", project.problem],
    ["Insight", project.insight],
    ["Approach", project.strategy],
    ["Result", project.result],
    ["Lesson", project.lesson],
  ].filter(([, text]) => text);

  return (
    <>
      <header className="page-hero" data-kind={project.category}>
        <SiteNav current="/work" />
        <div className="hero-text">
          <div>
            <p className="crumb"><Link href="/work">All work</Link></p>
            <h1>{project.title}</h1>
          </div>
          {project.summary && <p>{project.summary}</p>}
        </div>
        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
          </dl>
        )}
      </header>

      <main>
        <div className="stage">
          {embed ? (
            <iframe src={embed} title={`${project.title} video`} allow="fullscreen; picture-in-picture" allowFullScreen />
          ) : project.video ? (
            <video src={project.video} poster={project.cover?.url ?? undefined} controls playsInline preload="metadata" aria-label={`${project.title} video`} />
          ) : (
            project.cover && <Picture picture={project.cover} sizes="(max-width: 1240px) 100vw, 1240px" priority />
          )}
        </div>

        {story.length > 0 && (
          <div className="band">
            {story.map(([label, text]) => (
              <section key={label} className="story"><h2>{label}</h2><p>{text}</p></section>
            ))}
          </div>
        )}

        {gallery.length > 0 && (
          <section className="band tint" aria-label="More pictures">
            <div className="gallery" data-single={gallery.length === 1 || undefined}>
              {gallery.map((picture) => (
                <figure key={picture._key}>
                  <Picture picture={picture} sizes="(max-width: 700px) 100vw, 620px" />
                  {picture.caption && <figcaption className="soft">{picture.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        {project.link && (
          <p className="band slim"><a href={project.link} className="btn line">See it on {new URL(project.link).hostname.replace(/^www\./, "")}</a></p>
        )}

        {next && next.slug !== slug && (
          <Link href={`/work/${next.slug}`} className="next" data-kind={next.category}>
            <span>Next project</span>
            <strong>{next.title}</strong>
          </Link>
        )}
      </main>
    </>
  );
}
