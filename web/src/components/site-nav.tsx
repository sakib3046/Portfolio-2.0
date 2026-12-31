import { client } from "@/sanity/client";
import { SITE_QUERY } from "@/sanity/queries";
import { BottleNav } from "./bottle-nav";

export async function SiteNav() {
  const site = await client.fetch(SITE_QUERY);
  return <BottleNav name={site?.name ?? "Portfolio"} />;
}
