import { slices } from "./bottle-art";

// Each blog topic borrows one of the six ways the bottle is drawn on the homepage.
const STYLES: Record<string, string> = {
  Marketing: "Launch", Planning: "Idea", Leadership: "Research", Video: "Motion", Design: "Design", Photography: "Shoot",
};

export function BottleCover({ topic, kind }: { topic: string | null; kind: string | null }) {
  const style = kind === "analysis" ? "Research" : STYLES[topic ?? ""] ?? "Launch";
  const { art, background } = slices.find(({ name }) => name === style)!;
  return (
    <svg className="bottle-cover" viewBox="-480 -320 960 640" preserveAspectRatio="xMidYMid slice" style={{ background }} aria-hidden="true">
      <g transform="rotate(-16) translate(20 0) scale(.86)" dangerouslySetInnerHTML={{ __html: art }} />
    </svg>
  );
}
