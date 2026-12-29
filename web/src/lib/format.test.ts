import assert from "node:assert/strict";
import test from "node:test";
import { formatDate, videoEmbed } from "./format.ts";

test("videoEmbed", () => {
  const yt = "https://www.youtube-nocookie.com/embed/abc-123_X";
  assert.equal(videoEmbed("https://www.youtube.com/watch?v=abc-123_X&t=4"), yt);
  assert.equal(videoEmbed("https://youtu.be/abc-123_X?si=1"), yt);
  assert.equal(videoEmbed("https://youtube.com/shorts/abc-123_X"), yt);
  assert.equal(videoEmbed("https://vimeo.com/12345"), "https://player.vimeo.com/video/12345");
  assert.equal(videoEmbed("https://vimeo.com/12345/ab9"), "https://player.vimeo.com/video/12345?h=ab9");
  for (const bad of [null, "", "nope", "https://youtube.com/", "https://example.com/watch?v=abc"]) assert.equal(videoEmbed(bad), null);
});

test("formatDate", () => {
  assert.equal(formatDate("2026-03-01"), "1 March 2026");
  assert.equal(formatDate(null), null);
});
