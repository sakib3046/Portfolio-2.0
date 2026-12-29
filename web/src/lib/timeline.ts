export type Experience = {
  id: string;
  organisation: string;
  role: string;
  engagement: string;
  place: string | null;
  start: string; // YYYY-MM-DD
  end: string | null; // null while the work is ongoing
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
  /** The label runs left from the end of the bar, because it would not fit to the right. */
  flip: boolean;
  lane: number;
};

export type Timeline = {
  firstYear: number;
  ticks: { year: number; at: number }[];
  groups: { name: string; lanes: number; items: TimelineItem[] }[];
  mostAtOnce: number;
  defaultId: string;
};

const GROUP_ORDER = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Narrowest track the lanes are drawn on, used to estimate how much room a label needs.
const TRACK_PX = 640;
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

const labelWidth = (item: Experience) => {
  const second = item.place ? `${item.role}, ${item.place}` : item.role;
  const px = Math.max(item.organisation.length * 9, second.length * 7.6) + 30;
  return Math.min(100, (px / TRACK_PX) * 100);
};

const rightEdge = (item: TimelineItem) => item.left + item.width;

/** Lays out jobs on a shared date axis. Work that overlaps in time gets its own lane. */
export function buildTimeline(entries: Experience[], today: string): Timeline | null {
  const now = toMonth(today);
  const spans = entries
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

  // A job that ends in the month another starts is a handover, not an overlap.
  type Span = (typeof spans)[number];
  const until = (span: Span) => (span.ongoing ? now + 1 : Math.max(span.from + 1, span.to));
  const overlaps = (a: Span, b: Span) => a.from < until(b) && b.from < until(a);
  const mostAtOnce = Math.max(
    ...spans.map(({ from }) => spans.filter((other) => other.from <= from && from < until(other)).length),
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
        const need = Math.max(barRight - barLeft, labelWidth(span.entry));
        const flip = barLeft + need > 100;
        const left = flip ? Math.max(0, barRight - need) : barLeft;
        const right = flip ? barRight : barLeft + need;
        return {
          ...span.entry,
          ongoing: span.ongoing,
          dates: span.ongoing
            ? `Since ${monthName(span.from)}`
            : span.from === span.to
              ? monthName(span.from)
              : `${monthName(span.from)} to ${monthName(span.to)} (${duration(span.to - span.from + 1)})`,
          alongside: spans
            .filter((other) => other !== span && overlaps(span, other))
            .map((other) => other.entry.organisation)
            .filter((org, index, all) => org !== span.entry.organisation && all.indexOf(org) === index),
          barLeft,
          barWidth: barRight - barLeft,
          left,
          width: right - left,
          flip,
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
