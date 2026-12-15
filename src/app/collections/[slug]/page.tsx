import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BUNDLES, COLLECTIONS } from "@/content/catalogue";
import { collectionHasProducts, crumbsLd, itemListLd } from "@/content/seo";
import { JsonLd } from "@/components/JsonLd";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const dynamicParams = false;
export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = COLLECTIONS.find((x) => x.slug === slug);
  if (!c) return {};
  const title = c.line === "Attachments" ? "Braiding hair attachments" : `${c.title} hair`;
  return {
    title,
    description: c.blurb,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { title: `${title} · SLAY BRAIDS`, description: c.blurb, url: `/collections/${c.slug}` },
    // Empty collections ("coming soon") stay out of search until they have products.
    ...(collectionHasProducts(c) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const c = COLLECTIONS.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <div className="page">
      <JsonLd
        data={crumbsLd([
          { name: "Home", path: "/" },
          { name: "Shop all", path: "/shop" },
          { name: c.title, path: `/collections/${c.slug}` },
        ])}
      />
      {collectionHasProducts(c) && <JsonLd data={itemListLd(BUNDLES.filter((b) => b.line === c.line))} />}
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/shop">Shop all</Link>
          </li>
          <li aria-current="page">{c.title}</li>
        </ol>
      </nav>
      <h1 className="page-title">{c.title}</h1>
      <p className="page-lead">{c.blurb}</p>
      <ShopBrowser fixedLine={c.line} />
    </div>
  );
}
