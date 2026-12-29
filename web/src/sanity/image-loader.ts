type LoaderProps = { src: string; width: number; quality?: number };

// Lets Sanity's image CDN do the resizing that next/image normally does on a server.
export default function sanityImageLoader({ src, width, quality }: LoaderProps) {
  if (!src.startsWith("https://cdn.sanity.io/")) return src;
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  return url.toString();
}
