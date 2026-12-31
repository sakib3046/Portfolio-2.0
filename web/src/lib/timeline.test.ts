import assert from "node:assert/strict";
import test from "node:test";
import { buildTimeline, type Experience } from "./timeline.ts";

const job = (id: string, start: string, end: string | null, extra: Partial<Experience> = {}): Experience => ({
  id, organisation: id, logo: null, role: "Designer", engagement: "Remote/Freelance", place: null, yearsOnly: false, summary: null, url: null, start, end, ...extra,
});
const today = "2026-12-30";
const find = (timeline: ReturnType<typeof buildTimeline>, id: string) =>
  timeline!.groups.flatMap((group) => group.items).find((item) => item.id === id)!;

test("no entries gives no timeline", () => {
  assert.equal(buildTimeline([], today), null);
  assert.equal(buildTimeline([job("future", "2027-03-01", null)], today), null);
});

test("overlapping work never shares a lane, and labels never collide", () => {
  const jobs = Array.from({ length: 30 }, (_, i) =>
    job(`Client number ${i}`, `${2016 + (i % 10)}-${String((i % 12) + 1).padStart(2, "0")}-01`,
      i % 4 ? `${2017 + (i % 10)}-${String(((i * 5) % 12) + 1).padStart(2, "0")}-28` : null));
  for (const group of buildTimeline(jobs, today)!.groups) {
    for (const a of group.items) {
      assert.ok(a.left >= 0 && a.left + a.width <= 100.001, "inside the track");
      assert.ok(a.barLeft >= a.left - 0.001 && a.barLeft + a.barWidth <= a.left + a.width + 0.001, "bar inside its item");
      assert.ok(a.lane < group.lanes);
      for (const b of group.items) {
        if (a === b || a.lane !== b.lane) continue;
        assert.ok(a.left + a.width <= b.left + 0.001 || b.left + b.width <= a.left + 0.001, `${a.id} and ${b.id} collide`);
      }
    }
  }
});

test("counts simultaneous work, but not a handover in the same month", () => {
  assert.equal(buildTimeline([job("a", "2024-01-01", "2024-06-30"), job("b", "2024-06-01", null)], today)!.mostAtOnce, 1);
  const three = buildTimeline([job("a", "2024-01-01", null), job("b", "2024-03-01", "2024-09-01"), job("c", "2024-05-01", null)], today)!;
  assert.equal(three.mostAtOnce, 3);
  assert.deepEqual(find(three, "b").alongside, ["c", "a"]);
});

test("back-to-back jobs share a lane, overlapping ones do not", () => {
  const lanes = (end: string) => buildTimeline([job("a", "2020-01-01", end), job("b", "2023-04-01", null)], today)!.groups[0].lanes;
  assert.equal(lanes("2023-03-31"), 1);
  assert.equal(lanes("2023-06-30"), 2);
});

test("describes dates", () => {
  const timeline = buildTimeline([job("a", "2022-03-15", "2024-06-02"), job("b", "2025-01-01", null), job("c", "2023-05-01", "2023-05-20")], today);
  assert.equal(find(timeline, "a").dates, "Mar 2022 to Jun 2024 (2 years 4 months)");
  assert.equal(find(timeline, "b").dates, "Since Jan 2025");
  assert.equal(find(timeline, "c").dates, "May 2023");
});

test("short bars get their label beside them, long bars inside", () => {
  const timeline = buildTimeline([
    job("long", "2017-01-01", null), job("short-old", "2018-03-01", "2018-05-30"), job("short-new", "2026-09-01", null),
  ], today)!;
  assert.equal(find(timeline, "long").label, "start");
  assert.equal(find(timeline, "short-old").label, "after");
  assert.equal(find(timeline, "short-new").label, "before");
});

test("year-only jobs show no months and never claim an uncertain overlap", () => {
  const yearsOnly = true;
  const timeline = buildTimeline([
    job("since", "2019-06-01", null, { yearsOnly }), job("one", "2024-06-01", "2024-06-01", { yearsOnly }),
    job("range", "2021-05-01", "2023-02-01", { yearsOnly }), job("exact", "2021-12-01", "2022-06-30"),
  ], today)!;
  assert.equal(find(timeline, "since").dates, "Since 2019");
  assert.equal(find(timeline, "one").dates, "2024");
  assert.equal(find(timeline, "range").dates, "2021 to 2023");
  assert.deepEqual(find(timeline, "one").alongside, []);
  assert.equal(timeline.mostAtOnce, 3);
});

test("ongoing bars reach today, and full-time comes first", () => {
  const timeline = buildTimeline([
    job("a", "2020-01-01", null), job("b", "2021-01-01", null, { engagement: "Full-time" }), job("c", "2022-01-01", "2022-12-31", { engagement: "Hybrid" }),
  ], today)!;
  const { barLeft, barWidth } = find(timeline, "a");
  assert.ok(Math.abs(barLeft + barWidth - 100) < 0.001);
  assert.deepEqual(timeline.groups.map((group) => group.name), ["Full-time", "Hybrid", "Remote/Freelance"]);
  assert.equal(timeline.defaultId, "b");
});
