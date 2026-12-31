import Image from "next/image";
import Link from "next/link";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { PostGrid } from "@/components/post-grid";
import { ProjectGrid } from "@/components/project-grid";
import { SiteNav } from "@/components/site-nav";
import { SlicedBottle } from "@/components/sliced-bottle";
import { videoEmbed } from "@/lib/format";
import { sampleTestimonials, showSamples } from "@/lib/samples";
import { buildTimeline } from "@/lib/timeline";
import { client } from "@/sanity/client";
import { HOME_QUERY } from "@/sanity/queries";

// Shown until Site settings are filled in.
const FALLBACK = {
  headline: "I plan marketing that moves the business, and I know how to make it.",
  intro: "Creative visualizer in marketing. I start with the market and the customer, then lead the work through to launch.",
  about:
    "I work in a marketing department, so I start with the audience and the competition before I open a camera or an editing app. I also lead teams and speak in public, which helps when an idea needs explaining to a room.",
  services: [
    { _key: "strategy", title: "Strategy", covers: "Market and competitor analysis, campaign planning, content planning", benefit: "You know who you are talking to and what to say before money is spent." },
    { _key: "film", title: "Film and photo", covers: "Videography, cinematography and photography", benefit: "You get footage and stills shot for the places they will run." },
    { _key: "design", title: "Design and motion", covers: "Branding, graphic design, video editing, motion animation", benefit: "Every piece looks like it came from the same brand." },
    { _key: "digital", title: "Digital marketing", covers: "Social content, campaign rollout, performance review", benefit: "The work reaches people, and you learn what to do next." },
  ],
};

type Fact = { _key: string; title: string | null; detail: string; url?: string | null };

function FactList({ title, items }: { title: string; items: Fact[] }) {
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item._key}>
            {item.url ? <a href={item.url}>{item.title}</a> : <strong>{item.title}</strong>}
            {item.detail && <span className="soft">{item.detail}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Home() {
  const { settings, projects, experience, analysis, posts, ...content } = await client.fetch(HOME_QUERY);
  const sampled = showSamples && !content.testimonials.length;
  const testimonials = sampled ? sampleTestimonials : content.testimonials;

  const timeline = buildTimeline(
    experience.flatMap(({ _id, organisation, role, engagement, start, ...rest }) =>
      organisation && role && engagement && start ? [{ ...rest, id: _id, organisation, role, engagement, start }] : [],
    ),
    new Date().toISOString().slice(0, 10),
  );
  const services = settings?.services?.length ? settings.services : FALLBACK.services;
  const certificates = settings?.certificates ?? [];
  const education = settings?.education ?? [];
  const hasBackground = Boolean(
    education.length || certificates.length || settings?.skills?.length || settings?.tools?.length || settings?.languages?.length,
  );
  const reel = videoEmbed(settings?.reelUrl);
  const whatsapp = settings?.whatsapp?.replace(/\D/g, "");

  return (
    <>
      {sampled && (
        <p className="bg-ink px-4 py-2 text-center text-white">
          Preview: the testimonials are samples. The live site hides them until you add real ones.
        </p>
      )}
      <header className="hero">
        <SiteNav />
        <div className="hero-text">
          <h1>{settings?.headline ?? FALLBACK.headline}</h1>
          <div>
            <p>{settings?.intro ?? FALLBACK.intro}</p>
            <div className="btn-row">
              {projects.length > 0
                ? <Link href="/work" className="btn">See my work</Link>
                : <a href="#services" className="btn">See what I do</a>}
              {timeline && <a href="#experience" className="btn line">My experience</a>}
            </div>
          </div>
        </div>
        <SlicedBottle />
      </header>

      <main>
        {projects.length > 0 && (
          <section className="band" id="work">
            <div className="band-head"><h2>Selected work</h2><Link href="/work" className="btn line">All projects</Link></div>
            <ProjectGrid projects={projects} />
          </section>
        )}

        <section className="band about-band" id="about">
          <div className={settings?.portrait?.url ? "about with-portrait" : "about"}>
            {settings?.portrait?.url && (
              <div className="portrait">
                <Image src={settings.portrait.url} alt={settings.portrait.alt ?? `Portrait of ${settings.name ?? "me"}`} fill sizes="(max-width: 700px) 100vw, 540px" />
              </div>
            )}
            <div className="about-text">
              <h2>A marketer who makes the work too</h2>
              <p className="whitespace-pre-line text-xl">{settings?.about ?? FALLBACK.about}</p>
              {(settings?.cv || whatsapp) && (
                <div className="btn-row">
                  {settings?.cv && <a href={settings.cv} className="btn">Open my CV (PDF)</a>}
                  {whatsapp && <a href={`https://wa.me/${whatsapp}`} className="btn line">Message me on WhatsApp</a>}
                </div>
              )}
            </div>
          </div>
        </section>

        {timeline && (
          <section className="band tint" id="experience">
            <div className="band-head">
              <h2>Where I have worked</h2>
              <p>
                Since {timeline.firstYear}
                {timeline.mostAtOnce > 1 && `, with up to ${timeline.mostAtOnce} roles running at the same time`}.
                Pick one for details.
              </p>
            </div>
            <ExperienceTimeline timeline={timeline} />
          </section>
        )}

        {analysis.length > 0 && (
          <section className="band">
            <div className="band-head"><h2>How I think</h2><p>Marketing analysis in my own words.</p></div>
            <PostGrid posts={analysis} />
          </section>
        )}

        <section className="band sky" id="services">
          <div className="band-head"><h2>What I can take on</h2><p>One part of a campaign, or all of it.</p></div>
          <ul className="services">
            {services.map((service) => (
              <li key={service._key}><h3>{service.title}</h3><p>{service.covers}</p><p className="font-semibold">{service.benefit}</p></li>
            ))}
          </ul>
        </section>

        {reel && (
          <section className="band dark">
            <div className="band-head"><h2>Showreel</h2></div>
            <iframe src={reel} title="Showreel" loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen className="aspect-video w-full" />
          </section>
        )}

        {hasBackground && (
          <section className="band">
            <div className="band-head"><h2>Training and tools</h2><Link href="/certificates" className="btn line">All certificates</Link></div>
            <div className="background">
              {education.length > 0 && <FactList title="Education" items={education.map((item) => ({ ...item, detail: [item.place, item.detail].filter(Boolean).join(". ") }))} />}
              {certificates.length > 0 && <FactList title="Certificates" items={certificates.map((item) => ({ ...item, detail: [item.issuer, item.year].filter(Boolean).join(", ") }))} />}
              {[["Skills", settings?.skills], ["Software", settings?.tools], ["Languages", settings?.languages]].map(([title, items]) =>
                items?.length ? (
                  <section key={String(title)}><h3>{title}</h3><p>{new Intl.ListFormat("en").format(items as string[])}</p></section>
                ) : null,
              )}
            </div>
          </section>
        )}

        {testimonials.length > 0 && (
          <section className="band sun">
            <div className="band-head"><h2>What people say</h2></div>
            <ul className="quotes" tabIndex={0} aria-label="Testimonials">
              {testimonials.map((item) => (
                <li key={item._id}>
                  <blockquote>{item.quote}</blockquote>
                  <p><strong>{item.name}</strong>{item.role && <span className="soft block">{item.role}</span>}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {posts.length > 0 && (
          <section className="band">
            <div className="band-head"><h2>From the blog</h2><Link href="/blog" className="btn line">All posts</Link></div>
            <PostGrid posts={posts} />
          </section>
        )}
      </main>
    </>
  );
}
