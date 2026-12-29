import { rmSync } from "node:fs";

// Next.js keeps fetch responses between builds. Clear them so that every build
// reads the latest published content from Sanity.
rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
