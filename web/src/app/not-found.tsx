import Link from "next/link";
import { SiteNav } from "@/components/site-nav";

export default function NotFound() {
  return (
    <>
      <header className="page-hero" data-tone="sky"><SiteNav /></header>
      <main className="band sky">
        <h1>This page does not exist.</h1>
        <p className="my-8 text-xl">It may have moved, or the address has a typo.</p>
        <Link href="/" className="btn">Go to the homepage</Link>
      </main>
    </>
  );
}
