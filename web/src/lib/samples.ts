import type { HOME_QUERY_RESULT } from "../../sanity.types";

/**
 * Stand-ins for the testimonials until the first real one is added, so the
 * design can be judged locally. The live site hides the section instead.
 */
export const showSamples =
  process.env.NODE_ENV === "development" || process.env.SAMPLE_CONTENT === "1";

export const sampleTestimonials: HOME_QUERY_RESULT["testimonials"] = [
  { _id: "t1", quote: "A manager's real words go here, about a decision you made and what changed after it.", name: "Manager name", role: "Role and company" },
  { _id: "t2", quote: "A client's real words go here, about the problem you solved.", name: "Client name", role: "Role and company" },
];
