import type { Metadata } from "next";
import { Caveat, Familjen_Grotesk, Shrikhand } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { client } from "@/sanity/client";
import { SITE_QUERY } from "@/sanity/queries";
import "./globals.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });
// Only used for lettering in the bottle drawing.
const shrikhand = Shrikhand({ variable: "--font-shrikhand", subsets: ["latin"], weight: "400" });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: "600", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await client.fetch(SITE_QUERY);
  const name = settings?.name ?? "Portfolio";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
    title: { default: name, template: `%s | ${name}` },
    description: settings?.intro ?? undefined,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${familjen.variable} ${shrikhand.variable} ${caveat.variable} antialiased`}>
      <body>
        <SiteNav />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
