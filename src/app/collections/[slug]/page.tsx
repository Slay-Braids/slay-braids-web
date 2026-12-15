import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { COLLECTIONS } from "@/content/catalogue";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const dynamicParams = false;
export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = COLLECTIONS.find((x) => x.slug === slug);
  return c ? { title: c.title, description: c.blurb, alternates: { canonical: `/collections/${c.slug}` } } : {};
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const c = COLLECTIONS.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <div className="page">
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
