import type { HOME_QUERY_RESULT } from "../../sanity.types";

/**
 * Stand-ins for sections that have no content yet, so the design can be judged
 * locally. They are never part of a normal build: the live site hides empty sections.
 */
export const showSamples =
  process.env.NODE_ENV === "development" || process.env.SAMPLE_CONTENT === "1";

type Home = HOME_QUERY_RESULT;

const job = (
  _id: string, organisation: string, role: string, engagement: Home["experience"][number]["engagement"],
  place: Home["experience"][number]["place"], start: string, end: string | null, summary: string,
): Home["experience"][number] => ({ _id, organisation, role, engagement, place, start, end, yearsOnly: false, summary, url: null });

export const samples: Pick<Home, "projects" | "experience" | "testimonials" | "analysis" | "posts"> = {
  experience: [
    job("s1", "Sample Retail Group", "Creative Visualizer", "Full-time", "On-site", "2023-04-01", null, "What you are responsible for, who you work with, and one change you can point to."),
    job("s2", "Sample Agency", "Graphic Designer", "Full-time", "On-site", "2020-02-01", "2023-03-31", "Describe the role in two or three sentences."),
    job("s3", "Sample Food Brand", "Content Planner", "Part-time", "Remote", "2024-06-01", null, "Describe the role in two or three sentences."),
    job("s4", "Sample Startup", "Brand Designer", "Contract", "Remote", "2022-01-01", "2022-09-30", "Describe the project in two or three sentences."),
    job("s5", "Sample Event Company", "Video Editor", "Freelance", "Remote", "2021-05-01", "2024-02-28", "Describe the project in two or three sentences."),
    job("s6", "Sample Musician", "Director and Editor", "Freelance", "Hybrid", "2022-06-01", "2022-08-31", "Describe the project in two or three sentences."),
    job("s7", "Sample Clinic", "Motion Designer", "Freelance", "Remote", "2025-03-01", null, "Describe the project in two or three sentences."),
    job("s8", "Sample Studio", "Photographer", "Freelance", "On-site", "2019-03-01", "2020-04-30", "Describe the project in two or three sentences."),
  ],
  projects: [
    { _id: "p1", title: "Sample product launch", slug: "sample", summary: "The problem in one line, then what changed.", category: "Campaign", role: "Strategy, photography and design", cover: null },
    { _id: "p2", title: "Sample brand refresh", slug: "sample", summary: "The problem in one line, then what changed.", category: "Design", role: "Research, logo and brand guide", cover: null },
    { _id: "p3", title: "Sample video series", slug: "sample", summary: "The problem in one line, then what changed.", category: "Video", role: "Content plan, direction and edit", cover: null },
  ],
  testimonials: [
    { _id: "t1", quote: "A manager's real words go here, about a decision you made and what changed after it.", name: "Manager name", role: "Role and company" },
    { _id: "t2", quote: "A client's real words go here, about the problem you solved.", name: "Client name", role: "Role and company" },
  ],
  analysis: [
    { _id: "a1", title: "Sample: comparing three competitors", slug: "sample", excerpt: "Who they talk to, what they promise and the gap they leave.", topic: "Marketing", publishedAt: null },
    { _id: "a2", title: "Sample: a one-page campaign plan", slug: "sample", excerpt: "Goal, audience, channels, budget split and how success is measured.", topic: "Marketing", publishedAt: null },
  ],
  posts: [
    { _id: "b1", title: "Sample post about marketing", slug: "sample", excerpt: "One sentence that says what the reader will learn.", topic: "Marketing", publishedAt: null },
    { _id: "b2", title: "Sample post about video editing", slug: "sample", excerpt: "One sentence that says what the reader will learn.", topic: "Video", publishedAt: null },
  ],
};
