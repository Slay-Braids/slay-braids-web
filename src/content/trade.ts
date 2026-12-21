/**
 * Official trade price lists (SLAY LTD, "Official wholesalers price list" and "Official distributors
 * price list", received from the owner 21 Dec 2026; the PDFs are in public/price-lists/).
 *
 * - Wholesalers: minimum order 10 pieces ("MOQ-10PCS"). On the site the wholesale price applies once a
 *   line in the bag reaches 10 (10 bundles of a FUTURA colour, 10 packs of an attachment colour).
 * - Distributors: no minimum is stated on their list. Distributor orders are arranged on WhatsApp.
 * - Kinky and French curls are on the lists but not in the shop yet (no photos or retail prices).
 */
export const WHOLESALE_MIN = 10;

export interface TradeRow {
  /** As on the official lists. */
  product: string;
  /** What one piece is, where the site knows it. */
  unit?: "bundle" | "pack";
  /** Collection page, where there is one. */
  href: string;
  wholesale: number;
  distributor: number;
}

export const TRADE_PRICES: TradeRow[] = [
  { product: "FUTURA", unit: "bundle", href: "/collections/futura", wholesale: 15000, distributor: 15000 },
  { product: "Attachments", unit: "pack", href: "/collections/attachments", wholesale: 4900, distributor: 4900 },
  { product: "Kinky", href: "/collections/kinky", wholesale: 4000, distributor: 4000 },
  { product: "French curls 24″", href: "/collections/french-curls", wholesale: 6500, distributor: 6300 },
  { product: "French curls 16″", href: "/collections/french-curls", wholesale: 5900, distributor: 5700 },
  { product: "French curls 10″", href: "/collections/french-curls", wholesale: 5500, distributor: 5300 },
];

const row = (product: string) => TRADE_PRICES.find((r) => r.product === product)!;
/** Wholesale terms the shop applies in the bag. */
export const FUTURA_WHOLESALE = { price: row("FUTURA").wholesale, min: WHOLESALE_MIN } as const;
export const ATTACHMENT_WHOLESALE = { price: row("Attachments").wholesale, min: WHOLESALE_MIN } as const;

export const PRICE_LISTS = {
  wholesalers: "/price-lists/slay-wholesalers-price-list.pdf",
  distributors: "/price-lists/slay-distributors-price-list.pdf",
} as const;
