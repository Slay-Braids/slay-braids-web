import {
  BUNDLES,
  FUTURA_WHOLESALE,
  attachmentPriceShort,
  bundleCode,
  bundleHref,
  bundleTitle,
  formatNaira,
  unitName,
  type Bundle,
  type Collection,
} from "./catalogue";
import { contact, SITE_URL } from "./site";

/**
 * Search: what Google and others read about SLAY BRAIDS. Only owner-confirmed facts: name,
 * address (as given, no city added), WhatsApp number, social pages, products and prices.
 */

/** Search Console verification code (owner to supply; empty means no tag is added). */
export const GOOGLE_SITE_VERIFICATION = "";

export const SITE_DESCRIPTION =
  `Shop SLAY BRAIDS braiding hair: FUTURA bundles in straight, body wave, spiral curl and curly (₦15,500; wholesale ${formatNaira(FUTURA_WHOLESALE.price)} from ${FUTURA_WHOLESALE.min} bundles) and braiding attachments (${attachmentPriceShort()}). Order on WhatsApp. Wholesale and distributor price lists online.`;

const ORG_ID = `${SITE_URL}/#store`;

/** The shop itself (home page). */
export const storeLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Store",
      "@id": ORG_ID,
      name: "SLAY BRAIDS",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/media/brand/icon-512.png`,
      image: `${SITE_URL}/media/og.jpg`,
      description: SITE_DESCRIPTION,
      telephone: contact.whatsapp.display.replace(/\s/g, ""),
      address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "NG" },
      currenciesAccepted: "NGN",
      sameAs: contact.social.map((s) => s.href),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: contact.whatsapp.display.replace(/\s/g, ""),
        url: `https://wa.me/${contact.whatsapp.wa}`,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "SLAY BRAIDS",
      url: `${SITE_URL}/`,
      publisher: { "@id": ORG_ID },
      inLanguage: "en-NG",
    },
  ],
};

export const crumbsLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
});

export const itemListLd = (bundles: Bundle[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: bundles.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${bundleHref(b)}`, name: bundleTitle(b) })),
});

/** "Honey Bliss" + kind, written for search results and the page itself (facts from the data). */
export function productSearchTitle(b: Bundle) {
  const t = bundleTitle(b);
  if (b.line === "FUTURA") return `${t} FUTURA ${b.texture ? `${b.texture.toLowerCase()} ` : ""}hair, ${bundleCode(b)}`;
  if (b.line === "Attachments") return `${t} braiding attachment, ${bundleCode(b)}`;
  return `${t} ${b.line} hair, ${bundleCode(b)}`;
}

export function productDescription(b: Bundle) {
  const t = bundleTitle(b);
  const what =
    b.line === "FUTURA"
      ? `${t} is FUTURA ${b.texture ? `${b.texture.toLowerCase()} ` : ""}hair by SLAY BRAIDS, sold by the bundle`
      : b.line === "Attachments"
        ? `${t} is a SLAY BRAIDS braiding attachment, sold by the pack`
        : `${t} is ${b.line} hair by SLAY BRAIDS`;
  const price =
    b.price != null
      ? `: ${formatNaira(b.price)} per ${unitName(b)}${b.promo ? ` (${b.promo.label}, usually ${formatNaira(b.promo.was)})` : ""}`
      : "";
  const ws = b.wholesale ? `, or ${formatNaira(b.wholesale.price)} per ${unitName(b)} wholesale from ${b.wholesale.min} ${unitName(b)}s` : "";
  return `${what}${price}${ws}. Product code ${bundleCode(b)}. Order on WhatsApp.`;
}

/** Collections with no products yet stay out of search until they have some. */
export const collectionHasProducts = (c: Collection) => BUNDLES.some((b) => b.line === c.line);
