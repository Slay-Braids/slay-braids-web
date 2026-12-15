import type { Metadata } from "next";
import { BagView } from "@/components/shop/BagView";

export const metadata: Metadata = { title: "Your bag", robots: { index: false, follow: true }, alternates: { canonical: "/bag" } };

export default function BagPage() {
  return (
    <div className="page page-narrow">
      <h1 className="page-title">Your bag</h1>
      <BagView />
    </div>
  );
}
