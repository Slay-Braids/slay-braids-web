import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Every SLAY BRAIDS hair: FUTURA bundles and attachments, with prices. Order on WhatsApp.",
  alternates: { canonical: "/shop" },
};

export default function Shop() {
  return (
    <div className="page">
      <h1 className="page-title">Products</h1>
      <ShopBrowser />
    </div>
  );
}
