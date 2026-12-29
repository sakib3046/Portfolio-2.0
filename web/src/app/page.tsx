import Link from "next/link";
import { client } from "@/sanity/client";
import { PROJECTS_QUERY, SETTINGS_QUERY } from "@/sanity/queries";

export default async function Home() {
  const [settings, projects] = await Promise.all([
    client.fetch(SETTINGS_QUERY),
    client.fetch(PROJECTS_QUERY),
  ]);

  return (
    <main>
      <header className="bg-hot px-5 py-20 sm:px-16">
        <p className="text-xl font-semibold">{settings?.name ?? "Your name"}</p>
        <h1 className="mt-8 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          {settings?.headline ?? "Add your headline in Site settings"}
        </h1>
        {settings?.intro && <p className="mt-6 max-w-xl text-lg">{settings.intro}</p>}
      </header>
      <section className="px-5 py-16 sm:px-16">
        <h2 className="text-3xl font-bold tracking-tight">Case studies</h2>
        {projects.length === 0 ? (
          <p className="mt-6">Publish a project in the Studio and it will appear here.</p>
        ) : (
          <ul className="mt-6 divide-y-2 divide-ink border-y-2 border-ink">
            {projects.map((project) => (
              <li key={project._id}>
                <Link href={`/work/${project.slug}`} className="block py-6 hover:underline">
                  <span className="text-2xl font-semibold">{project.title}</span>
                  {project.summary && <span className="mt-1 block">{project.summary}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
