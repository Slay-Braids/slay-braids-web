import type { Metadata } from "next";
import { BUNDLES } from "@/content/catalogue";
import { itemListLd } from "@/content/seo";
import { JsonLd } from "@/components/JsonLd";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const metadata: Metadata = {
  title: "Shop all",
  description:
    "Every SLAY BRAIDS hair with prices: FUTURA bundles (₦15,500; wholesale ₦13,500 from 12 bundles) and braiding attachments (₦5,200 per pack; wholesale ₦4,900 from 25 packs). Order on WhatsApp.",
  alternates: { canonical: "/shop" },
};

export default function Shop() {
  return (
    <div className="page">
      <JsonLd data={itemListLd(BUNDLES)} />
      <h1 className="page-title">Products</h1>
      <ShopBrowser />
    </div>
  );
}
