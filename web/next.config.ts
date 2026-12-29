import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is built to plain HTML in `out/` and hosted free on Cloudflare.
  // A publish in Sanity triggers a new build. Static export does not support
  // `cacheComponents` or `partialPrefetching`, so they stay off.
  output: "export",
  images: { loader: "custom", loaderFile: "./src/sanity/image-loader.ts" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
