import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProjectGrid } from "@/components/project-grid";
import { SiteNav } from "@/components/site-nav";
import { client } from "@/sanity/client";
import { PROJECTS_QUERY } from "@/sanity/queries";

export const metadata: Metadata = {
  title: "Work",
  description: "Branding, social campaigns, motion, illustration and print.",
};

export default async function Work() {
  const projects = await client.fetch(PROJECTS_QUERY);
  // One slice each from six projects, favouring different kinds of work.
  const withCover = projects.filter((project) => project.cover?.url);
  const firstOfKind = withCover.filter((project, index) => withCover.findIndex(({ category }) => category === project.category) === index);
  const strips = [...new Set([...firstOfKind, ...withCover])].slice(0, 6);

  return (
    <>
      <header className="page-hero" data-tone="pink">
        <SiteNav current="/work" />
        <div className="hero-text">
          <h1>Work that has a job to do</h1>
          <p>Branding, social campaigns, motion, illustration and print. Pick a strip to open a project, or see them all below.</p>
        </div>
        {strips.length > 2 && (
          <ul className="strips">
            {strips.map((project, index) => (
              <li key={project._id}>
                <Link href={`/work/${project.slug}`}>
                  <Image src={project.cover!.url!} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" priority={index < 3} />
                  <span>{project.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>
      <main className="band">
        {projects.length
          ? <ProjectGrid projects={projects} filterable />
          : <p className="text-xl">The first project is on its way.</p>}
      </main>
    </>
  );
}
