/**
 * Official trade price lists (SLAY LTD, "Official wholesalers price list" and "Official distributors
 * price list", received from the owner 21 Dec 2026; the PDFs are in public/price-lists/).
 *
 * - Wholesalers: minimum order 10 pieces for FUTURA only; attachments, kinky and French curls from 25
 *   pieces (owner, 21 Dec 2026: "Futura is the only one for 10pcs, attachment and the rest are 25pcs for
 *   the wholesalers"; the PDF's "MOQ-10PCS" is FUTURA's). On the site the wholesale price applies once
 *   a line in the bag reaches its minimum (10 bundles of a FUTURA colour, 25 packs of an attachment).
 * - Distributors: no minimum is stated on their list. Distributor orders are arranged on WhatsApp.
 * - Kinky and French curls are on the lists but not in the shop yet (no photos or retail prices).
 */
/** Wholesale minimum (pieces): FUTURA 10, everything else 25. */
export const FUTURA_MIN = 10;
export const WHOLESALE_MIN = 25;

export interface TradeRow {
  /** As on the official lists. */
  product: string;
  /** What one piece is, where the site knows it. */
  unit?: "bundle" | "pack";
  /** Collection page, where there is one. */
  href: string;
  wholesale: number;
  /** Minimum pieces for the wholesale price. */
  min: number;
  distributor: number;
}

export const TRADE_PRICES: TradeRow[] = [
  { product: "FUTURA", unit: "bundle", href: "/collections/futura", wholesale: 15000, min: FUTURA_MIN, distributor: 15000 },
  { product: "Attachments", unit: "pack", href: "/collections/attachments", wholesale: 4900, min: WHOLESALE_MIN, distributor: 4900 },
  { product: "Kinky", href: "/collections/kinky", wholesale: 4000, min: WHOLESALE_MIN, distributor: 4000 },
  { product: "French curls 24″", href: "/collections/french-curls", wholesale: 6500, min: WHOLESALE_MIN, distributor: 6300 },
  { product: "French curls 16″", href: "/collections/french-curls", wholesale: 5900, min: WHOLESALE_MIN, distributor: 5700 },
  { product: "French curls 10″", href: "/collections/french-curls", wholesale: 5500, min: WHOLESALE_MIN, distributor: 5300 },
];

const row = (product: string) => TRADE_PRICES.find((r) => r.product === product)!;
/** Wholesale terms the shop applies in the bag. */
export const FUTURA_WHOLESALE = { price: row("FUTURA").wholesale, min: row("FUTURA").min } as const;
export const ATTACHMENT_WHOLESALE = { price: row("Attachments").wholesale, min: row("Attachments").min } as const;

export const PRICE_LISTS = {
  wholesalers: "/price-lists/slay-wholesalers-price-list.pdf",
  distributors: "/price-lists/slay-distributors-price-list.pdf",
} as const;
