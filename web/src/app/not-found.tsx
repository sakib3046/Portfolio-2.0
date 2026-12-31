import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-hero" data-tone="sky">
      <div className="band">
        <h1>This page does not exist.</h1>
        <p className="my-8 text-xl">It may have moved, or the address has a typo.</p>
        <Link href="/" className="btn">Go to the homepage</Link>
      </div>
    </main>
  );
}
