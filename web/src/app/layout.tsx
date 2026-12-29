import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import { client } from "@/sanity/client";
import { SETTINGS_QUERY } from "@/sanity/queries";
import "./globals.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });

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
    <html lang="en" className={`${familjen.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
