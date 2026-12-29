export function formatDate(date: string | null) {
  if (!date) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`));
}

/** Player address for a YouTube or Vimeo link, or null when it is neither. */
export function videoEmbed(link: string | null | undefined) {
  if (!link || !URL.canParse(link)) return null;
  const url = new URL(link);
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined = null;
  if (host === "youtu.be") id = parts[0];
  if (host === "youtube.com") {
    id = ["shorts", "embed", "live"].includes(parts[0]) ? parts[1] : url.searchParams.get("v");
  }
  if (id && /^[\w-]+$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
  if (host === "vimeo.com") {
    const at = parts.findIndex((part) => /^\d+$/.test(part));
    // Unlisted Vimeo videos carry a second code after the number.
    if (at >= 0) return `https://player.vimeo.com/video/${parts[at]}${parts[at + 1] ? `?h=${encodeURIComponent(parts[at + 1])}` : ""}`;
  }
  return null;
}
