import type { Metadata } from "next";
import { Caveat, Familjen_Grotesk, Shrikhand } from "next/font/google";
import { client } from "@/sanity/client";
import { SETTINGS_QUERY } from "@/sanity/queries";
import "./globals.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });
// Only used for lettering in the bottle drawing.
const shrikhand = Shrikhand({ variable: "--font-shrikhand", subsets: ["latin"], weight: "400" });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: "600", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await client.fetch(SETTINGS_QUERY);
  const name = settings?.name ?? "Portfolio";
  return {
    title: { default: name, template: `%s | ${name}` },
    description: settings?.intro ?? undefined,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${familjen.variable} ${shrikhand.variable} ${caveat.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
