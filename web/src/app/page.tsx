import Image from "next/image";
import Link from "next/link";
import { CaseStudies } from "@/components/case-studies";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { PostList } from "@/components/post-list";
import { SlicedBottle } from "@/components/sliced-bottle";
import { videoEmbed } from "@/lib/format";
import { samples, showSamples } from "@/lib/samples";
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
  const content = await client.fetch(HOME_QUERY);
  const settings = content.settings;
  const sampled: string[] = [];
  const section = <Key extends keyof typeof samples>(key: Key) => {
    if (content[key].length || !showSamples) return content[key];
    sampled.push(key);
    return samples[key];
  };
  const projects = section("projects");
  const experience = section("experience");
  const testimonials = section("testimonials");
  const analysis = section("analysis");
  const posts = section("posts");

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
  const socials = settings?.socials ?? [];
  const hasContact = Boolean(settings?.email || whatsapp || socials.length);

  const links = [
    projects.length > 0 && ["Work", "#work"],
    ["About", "#about"],
    timeline && ["Experience", "#experience"],
    ["Services", "#services"],
    posts.length > 0 && ["Blog", "/blog"],
  ].filter((link) => Array.isArray(link));

  return (
    <>
      {sampled.length > 0 && (
        <p className="bg-ink px-4 py-2 text-center text-white">
          Preview: sample content fills the empty sections. The live site hides them.
        </p>
      )}
      <header className="hero">
        <nav aria-label="Main">
          <Link href="/" className="me">{settings?.name ?? "Portfolio"}</Link>
          {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          {hasContact && <a href="#contact" className="btn">Contact</a>}
        </nav>
        <div className="hero-text">
          <h1>{settings?.headline ?? FALLBACK.headline}</h1>
          <div>
            <p>{settings?.intro ?? FALLBACK.intro}</p>
            <div className="btn-row">
              {projects.length > 0
                ? <a href="#work" className="btn">See my work</a>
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
            <div className="band-head"><h2>Case studies</h2><p>The problem, the thinking and what changed.</p></div>
            <CaseStudies projects={projects} />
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
            <PostList posts={analysis} />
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
            <div className="band-head"><h2>Training and tools</h2></div>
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
            <PostList posts={posts} />
          </section>
        )}
      </main>

      <footer className={hasContact ? "band hot" : "band hot slim"} id="contact">
        {hasContact && (
          <>
            <h2>Have a campaign in mind?</h2>
            <div className="contact-links">
              {settings?.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
              {whatsapp && <a href={`https://wa.me/${whatsapp}`}>WhatsApp {settings?.whatsapp}</a>}
            </div>
            <ul className="socials">{socials.map((item) => <li key={item._key}><a href={item.url ?? "#"}>{item.label}</a></li>)}</ul>
          </>
        )}
        <p>{[settings?.name, settings?.role ?? "Creative visualizer in marketing"].filter(Boolean).join(", ")}</p>
      </footer>
    </>
  );
}
