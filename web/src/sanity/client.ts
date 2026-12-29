import { createClient } from "next-sanity";

// Pages are only fetched while building, so read the API directly:
// the CDN can still hold the old version just after a publish.
export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2026-12-01",
  useCdn: false,
});
