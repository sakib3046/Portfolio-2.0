import Link from "next/link";
import { client } from "@/sanity/client";
import { SITE_QUERY } from "@/sanity/queries";

const LINKS = [
  ["Work", "/work"],
  ["About", "/#about"],
  ["Experience", "/#experience"],
  ["Certificates", "/certificates"],
  ["Blog", "/blog"],
];

export async function SiteNav({ current }: { current?: string }) {
  const site = await client.fetch(SITE_QUERY);
  return (
    <nav className="site-nav" aria-label="Main">
      <Link href="/" className="me">{site?.name ?? "Portfolio"}</Link>
      {LINKS.map(([label, href]) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>{label}</Link>
      ))}
      <a href="#contact" className="btn">Contact</a>
    </nav>
  );
}
