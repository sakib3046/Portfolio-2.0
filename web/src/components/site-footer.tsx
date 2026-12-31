import { client } from "@/sanity/client";
import { SITE_QUERY } from "@/sanity/queries";

export async function SiteFooter() {
  const site = await client.fetch(SITE_QUERY);
  const whatsapp = site?.whatsapp?.replace(/\D/g, "");
  return (
    <footer className="band hot" id="contact">
      <h2>Have a campaign in mind?</h2>
      <div className="contact-links">
        {site?.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
        {whatsapp && <a href={`https://wa.me/${whatsapp}`}>WhatsApp {site?.whatsapp}</a>}
      </div>
      <ul className="socials">
        {site?.socials?.map((item) => <li key={item._key}><a href={item.url ?? "#"}>{item.label}</a></li>)}
      </ul>
      <p>{[site?.name, site?.role ?? "Creative visualizer in marketing"].filter(Boolean).join(", ")}</p>
    </footer>
  );
}
