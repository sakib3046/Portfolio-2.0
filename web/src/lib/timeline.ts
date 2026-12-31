export type Experience = {
  id: string;
  organisation: string;
  logo: string | null;
  role: string;
  engagement: string;
  place: string | null;
  start: string; // YYYY-MM-DD
  end: string | null; // null while the work is ongoing
  yearsOnly: boolean | null; // the months in start and end are not known
  summary: string | null;
  url: string | null;
};

export type TimelineItem = Experience & {
  ongoing: boolean;
  dates: string;
  alongside: string[];
  /** Bar position on the date axis, in percent. */
  barLeft: number;
  barWidth: number;
  /** Space taken by the bar and its label together, in percent. */
  left: number;
  width: number;
  /** Where the label sits. Short bars get theirs beside them, so text never crosses the bar's edge. */
  label: "start" | "end" | "before" | "after";
  lane: number;
};

export type Timeline = {
  firstYear: number;
  ticks: { year: number; at: number }[];
  groups: { name: string; lanes: number; items: TimelineItem[] }[];
  mostAtOnce: number;
  defaultId: string;
};

const GROUP_ORDER = ["Full-time", "Own business", "Part-time", "Contract", "Hybrid", "Remote/Freelance", "Internship"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Narrowest track the lanes are drawn on, used to estimate how much room a label needs.
const TRACK_PX = 640;
// On a full-size screen the track is about twice that wide, so a label up to
// this many times its bar's width still fits inside.
const FITS_INSIDE = 2.2;
// Lets back-to-back jobs share a lane despite rounding.
const ROUNDING = 0.001;

const toMonth = (date: string) => {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + month - 1;
};
const monthName = (month: number) => `${MONTHS[month % 12]} ${Math.floor(month / 12)}`;

function duration(months: number) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? "month" : "months"}`);
  return parts.join(" ");
}

// With no known months, draw the job across each whole year it touches.
const wholeYears = (item: Experience): Experience => ({
  ...item,
  start: `${item.start.slice(0, 4)}-01-01`,
  end: item.end && `${item.end.slice(0, 4)}-12-31`,
});

const LOGO_PX = 46; // the company logo and the gap next to it
const labelWidth = (item: Experience) => {
  const second = item.place ? `${item.role}, ${item.place}` : item.role;
  const px = Math.max(item.organisation.length * 9, second.length * 7.6) + 30 + LOGO_PX;
  return Math.min(100, (px / TRACK_PX) * 100);
};

const rightEdge = (item: TimelineItem) => item.left + item.width;

function describeDates({ entry, from, to, ongoing }: { entry: Experience; from: number; to: number; ongoing: boolean }) {
  const name = entry.yearsOnly ? (month: number) => String(Math.floor(month / 12)) : monthName;
  if (ongoing) return `Since ${name(from)}`;
  if (name(from) === name(to)) return name(from);
  const range = `${name(from)} to ${name(to)}`;
  return entry.yearsOnly ? range : `${range} (${duration(to - from + 1)})`;
}

/** Lays out jobs on a shared date axis. Work that overlaps in time gets its own lane. */
export function buildTimeline(entries: Experience[], today: string): Timeline | null {
  const now = toMonth(today);
  const spans = entries
    .map((entry) => (entry.yearsOnly ? wholeYears(entry) : entry))
    .filter((entry) => toMonth(entry.start) <= now)
    .map((entry) => {
      const from = toMonth(entry.start);
      const ongoing = !entry.end || entry.end > today;
      return { entry, from, ongoing, to: ongoing ? now : Math.max(from, toMonth(entry.end!)) };
    })
    .sort((a, b) => b.from - a.from || a.entry.organisation.localeCompare(b.entry.organisation));
  if (!spans.length) return null;

  const firstYear = Math.floor(Math.min(...spans.map((span) => span.from)) / 12);
  const axisStart = firstYear * 12;
  const axisLength = now + 1 - axisStart;
  const percent = (month: number) => ((month - axisStart) / axisLength) * 100;

  // Only count overlaps that are certain. A job that ends in the month another
  // starts is a handover, and when only the years are known, work may have
  // started as late as December or ended as early as January.
  type Span = (typeof spans)[number];
  const sureFrom = ({ entry, from }: Span) => (entry.yearsOnly ? from + 11 : from);
  const sureUntil = ({ entry, from, to, ongoing }: Span) => {
    if (ongoing) return now + 1;
    return entry.yearsOnly ? to - 11 : Math.max(from + 1, to);
  };
  const isSure = (span: Span) => sureFrom(span) < sureUntil(span);
  const overlaps = (a: Span, b: Span) =>
    isSure(a) && isSure(b) && sureFrom(a) < sureUntil(b) && sureFrom(b) < sureUntil(a);
  const mostAtOnce = Math.max(
    ...spans.map((span) =>
      spans.filter((other) => isSure(other) && sureFrom(other) <= sureFrom(span) && sureFrom(span) < sureUntil(other)).length,
    ),
  );

  const names = [...new Set(spans.map((span) => span.entry.engagement))].sort(
    (a, b) => (GROUP_ORDER.indexOf(a) + 1 || 99) - (GROUP_ORDER.indexOf(b) + 1 || 99),
  );
  const groups = names.map((name) => {
    const laneEdges: number[] = []; // left edge of the last item placed in each lane
    const items = spans
      .filter((span) => span.entry.engagement === name)
      .map((span): TimelineItem => {
        const barLeft = percent(span.from);
        const barRight = percent(span.to + 1);
        const text = labelWidth(span.entry);
        const need = Math.max(barRight - barLeft, text);
        const beside = text > (barRight - barLeft) * FITS_INSIDE;
        let label: TimelineItem["label"] = "start";
        let left = barLeft;
        let right = barLeft + need;
        if (beside && barRight + text <= 100) {
          label = "after";
          right = barRight + text;
        } else if (beside && barLeft - text >= 0) {
          label = "before";
          left = barLeft - text;
          right = barRight;
        } else if (right > 100 + ROUNDING) {
          label = "end";
          left = Math.max(0, barRight - need);
          right = barRight;
        }
        return {
          ...span.entry,
          ongoing: span.ongoing,
          dates: describeDates(span),
          alongside: spans
            .filter((other) => other !== span && overlaps(span, other))
            .map((other) => other.entry.organisation)
            .filter((org, index, all) => org !== span.entry.organisation && all.indexOf(org) === index),
          barLeft,
          barWidth: barRight - barLeft,
          left,
          width: right - left,
          label,
          lane: 0,
        };
      });
    // Fill lanes from the right, so current work sits at the top.
    for (const item of [...items].sort((a, b) => rightEdge(b) - rightEdge(a) || b.left - a.left)) {
      const free = laneEdges.findIndex((edge) => rightEdge(item) <= edge + ROUNDING);
      item.lane = free === -1 ? laneEdges.length : free;
      laneEdges[item.lane] = item.left;
    }
    return { name, lanes: laneEdges.length, items };
  });

  const years = Math.floor(now / 12) - firstYear + 1;
  const step = Math.ceil(years / 9);
  const ticks = Array.from({ length: years }, (_, index) => ({
    year: firstYear + index,
    at: percent(axisStart + index * 12),
  })).filter((tick, index) => index % step === 0 && (index === 0 || tick.at < 93));

  const current = spans.find((span) => span.ongoing && span.entry.engagement === "Full-time");
  const defaultId = (current ?? spans.find((span) => span.ongoing) ?? spans[0]).entry.id;
  return { firstYear, ticks, groups, mostAtOnce, defaultId };
}
