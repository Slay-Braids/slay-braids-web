import type { MetadataRoute } from "next";
import { BUNDLES, COLLECTIONS } from "@/content/catalogue";
import { collectionHasProducts } from "@/content/seo";
import { SITE_URL } from "@/content/site";

export const dynamic = "force-static";

/**
 * Every indexable page (generated at build): home, shop, collections with products, product pages
 * (with their photos, for image search), about, contact. Empty collections are left out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1, images: [`${SITE_URL}/media/photo-studio-group-1536.jpg`] },
    { url: `${SITE_URL}/shop`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    ...COLLECTIONS.filter(collectionHasProducts).map((c) => ({
      url: `${SITE_URL}/collections/${c.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...BUNDLES.map((b) => ({
      url: `${SITE_URL}/hair/${b.code}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: b.photos.map((k) => `${SITE_URL}/media/catalogue/${k}-960.jpg`),
    })),
    { url: `${SITE_URL}/wholesale`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "monthly", priority: 0.5 },
  ];
}
