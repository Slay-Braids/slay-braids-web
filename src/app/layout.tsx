import type { Metadata, Viewport } from "next";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import { SITE_URL } from "@/content/site";
import { GOOGLE_SITE_VERIFICATION, SITE_DESCRIPTION } from "@/content/seo";
import { BagProvider } from "@/components/shop/Bag";
import { SiteHeader } from "@/components/shop/SiteHeader";
import { SiteFooter } from "@/components/shop/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsApp";
import { Motion } from "@/components/shop/Motion";

export const metadata: Metadata = {
  title: { default: "SLAY BRAIDS: braiding hair, FUTURA bundles and attachments", template: "%s · SLAY BRAIDS" },
  description: SITE_DESCRIPTION,
  applicationName: "SLAY BRAIDS",
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "SLAY BRAIDS",
    title: "SLAY BRAIDS",
    description: SITE_DESCRIPTION,
    locale: "en_NG",
    images: [{ url: "/media/og.jpg", width: 1200, height: 630, alt: "SLAY BRAIDS" }],
  },
  twitter: { card: "summary_large_image", images: ["/media/og.jpg"] },
  icons: {
    icon: [{ url: "/media/brand/icon-32.png", sizes: "32x32" }],
    apple: [{ url: "/media/brand/icon-180.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#780107",
  // A light shop: browsers' own "dark mode for websites" leaves it alone.
  colorScheme: "only light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <BagProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <WhatsAppButton />
          <Motion />
        </BagProvider>
      </body>
    </html>
  );
}
