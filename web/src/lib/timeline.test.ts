import assert from "node:assert/strict";
import test from "node:test";
import { buildTimeline, type Experience } from "./timeline.ts";

const job = (id: string, start: string, end: string | null, extra: Partial<Experience> = {}): Experience => ({
  id, organisation: id, role: "Designer", engagement: "Freelance", place: null, summary: null, url: null, start, end, ...extra,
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

test("ongoing bars reach today, and full-time comes first", () => {
  const timeline = buildTimeline([job("a", "2020-01-01", null), job("b", "2021-01-01", null, { engagement: "Full-time" })], today)!;
  const { barLeft, barWidth } = find(timeline, "a");
  assert.ok(Math.abs(barLeft + barWidth - 100) < 0.001);
  assert.deepEqual(timeline.groups.map((group) => group.name), ["Full-time", "Freelance"]);
  assert.equal(timeline.defaultId, "b");
});
