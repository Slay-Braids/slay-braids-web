import type { NextConfig } from "next";

// Static export: the site is fully pre-rendered. Interactive 3D is a lazy client island.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // When this build was made: dated offers (the Christmas promo) are decided once per build, the same
  // way in the pre-built pages and in the browser (src/content/catalogue.ts).
  // BUILD_TIME may be given to rehearse a date (e.g. BUILD_TIME=$(date -d 2027-01-06 +%s000) pnpm build).
  env: { BUILD_TIME: process.env.BUILD_TIME || String(Date.now()) },
};

export default nextConfig;
