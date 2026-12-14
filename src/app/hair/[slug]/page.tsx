import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BUNDLES, bundleCode, bundleTitle, priceLabel } from "@/content/catalogue";
import { ProductPage } from "@/components/catalogue/ProductPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return BUNDLES.map((b) => ({ slug: b.code }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = BUNDLES.find((x) => x.code === slug);
  if (!b) return {};
  const title = b.name
    ? `${b.name} · ${b.texture} · SLAY BRAIDS`
    : `${bundleTitle(b)}: ${b.look} ${b.texture.toLowerCase()} · SLAY BRAIDS`;
  const description = `${b.name ? `${b.name}, ${b.texture.toLowerCase()}` : `${b.look} ${b.texture.toLowerCase()}`} hair from SLAY BRAIDS (${bundleCode(b)}). ${priceLabel(b)}. Order on WhatsApp.`;
  return {
    title,
    description,
    alternates: { canonical: `/hair/${b.code}` },
    openGraph: { title, description, url: `/hair/${b.code}`, images: [{ url: `/media/catalogue/${b.photos[0]}-960.jpg` }] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const b = BUNDLES.find((x) => x.code === slug);
  if (!b) notFound();
  return <ProductPage bundle={b} />;
}
