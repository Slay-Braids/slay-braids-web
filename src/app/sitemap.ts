import type { MetadataRoute } from "next";
import { BUNDLES } from "@/content/catalogue";
import { SITE_URL } from "@/content/site";

export const dynamic = "force-static";

/** The home page and every bundle page (generated at build, so new bundles are listed). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...BUNDLES.map((b) => ({ url: `${SITE_URL}/hair/${b.code}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
