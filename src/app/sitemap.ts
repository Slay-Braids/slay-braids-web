import type { MetadataRoute } from "next";
import { BUNDLES, COLLECTIONS } from "@/content/catalogue";
import { SITE_URL } from "@/content/site";

export const dynamic = "force-static";

/** Every page: home, shop, collections, bundles, about, contact (generated at build). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "weekly", priority: 0.9 },
    ...COLLECTIONS.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...BUNDLES.map((b) => ({ url: `${SITE_URL}/hair/${b.code}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
