import type { Metadata } from "next";
import Image from "next/image";
import { SiteNav } from "@/components/site-nav";
import { client } from "@/sanity/client";
import { CERTIFICATES_QUERY } from "@/sanity/queries";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Courses, certificates and education.",
};

// The burst from the last strip of the homepage bottle, redrawn as a seal.
const SEAL = Array.from({ length: 32 }, (_, index) => {
  const angle = (index / 32) * Math.PI * 2;
  const radius = index % 2 ? 41 : 49;
  return `${(50 + Math.sin(angle) * radius).toFixed(1)},${(50 - Math.cos(angle) * radius).toFixed(1)}`;
}).join(" ");

export default async function Certificates() {
  const settings = await client.fetch(CERTIFICATES_QUERY);
  const certificates = settings?.certificates ?? [];
  const education = settings?.education ?? [];

  return (
    <>
      <header className="page-hero" data-tone="sky">
        <SiteNav current="/certificates" />
        <div className="hero-text">
          <h1>Still learning, with proof</h1>
          <p>The courses I have finished and where I studied.</p>
        </div>
      </header>

      <main>
        <section className="band certificates-band">
          <h2 className="sr-only">Certificates</h2>
          {certificates.length ? (
            <ul className="certificates">
              {certificates.map((item) => {
                const picture = item.image;
                return (
                  <li key={item._key}>
                    <div className="certificate-top">
                      {picture?.url
                        ? <Image src={picture.url} alt={`${item.title} certificate`} fill sizes="(max-width: 700px) 100vw, 600px" />
                        : <p aria-hidden="true">Certificate</p>}
                      <svg className="seal" viewBox="0 0 100 100" aria-hidden="true">
                        <polygon points={SEAL} />
                        <path d="M31 51 44 64 70 37" />
                      </svg>
                    </div>
                    <div className="certificate-text">
                      <h3>{item.title}</h3>
                      <p>{[item.issuer, item.year].filter(Boolean).join(", ")}</p>
                      {item.learned && <p className="whitespace-pre-line">{item.learned}</p>}
                      {(picture?.url || item.url) && (
                        <div className="btn-row">
                          {picture?.url && <a href={picture.url} className="btn">View certificate</a>}
                          {item.url && <a href={item.url} className="btn line">Check it online</a>}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-xl">Certificates are on their way.</p>}
        </section>

        {education.length > 0 && (
          <section className="band sun">
            <div className="band-head"><h2>Education</h2></div>
            <ul className="services">
              {education.map((item) => (
                <li key={item._key}><h3>{item.title}</h3><p>{item.place}</p><p className="font-semibold">{item.detail}</p></li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
