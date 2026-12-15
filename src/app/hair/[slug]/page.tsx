import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BUNDLES } from "@/content/catalogue";
import { productDescription, productSearchTitle } from "@/content/seo";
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
  const title = productSearchTitle(b);
  const description = productDescription(b);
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
