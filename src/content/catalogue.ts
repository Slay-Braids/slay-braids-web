/**
 * The SLAY BRAIDS hair catalogue (owner request, 13 Dec 2026): every bundle in the owner's
 * bundle photographs and videos (Drive, 8–13 Dec 2026). Media: scripts/encode-catalogue.mjs.
 *
 * What is NOT invented here:
 * - `name`: the official colour names from SLAY BRAIDS (owner, 14 Dec 2026). A bundle without one
 *   is shown as "Colour NN" with a plain description of what the picture shows (`look`). Several
 *   bundles share a name (the same colour in different textures).
 * - `price`: ₦15,500 for every bundle (owner, 13 Dec 2026: "All hair is 15,500 naira"); wholesale
 *   ₦15,000 per bundle from 10 bundles (official wholesalers price list, 21 Dec 2026). The order
 *   button opens WhatsApp with the bundle's code. A bundle without a price says "Price on request".
 * - No fibre, length, weight or care claims are made per bundle.
 *
 * Ready for online ordering later (Paystack): each bundle has a stable code (`sb-01`…), a slug
 * for its page and a `price` field; a cart and checkout can be added without changing pages.
 */
import { ATTACHMENT_WHOLESALE, FUTURA_WHOLESALE } from "./trade";
export type Texture = "Straight" | "Body wave" | "Spiral curl" | "Curly";
export const TEXTURES: Texture[] = ["Straight", "Body wave", "Spiral curl", "Curly"];

/**
 * Product lines (owner, 14 Dec 2026): the catalogue's first level. FUTURA has textures (the
 * second level); Attachments, Kinky and French curls are shown by colour only. Every bundle
 * photographed so far is FUTURA; the other lines fill in as their pictures arrive.
 */
export type Line = "FUTURA" | "Attachments" | "Kinky" | "French curls";
/**
 * Attachments: ₦5,200 per pack retail (owner, 15 Dec 2026); wholesale ₦4,900 per pack from 10 packs
 * (official wholesalers price list, 21 Dec 2026; it replaces "from 25 packs"). Attachment photos
 * arrive on the Drive named by colour, ending in "AT".
 */
export const ATTACHMENT_PRICING = { price: 5200, unit: "pack", wholesale: ATTACHMENT_WHOLESALE } as const;
/**
 * Christmas promo (owner, 17 Dec 2026): attachments ₦4,900 per pack retail instead of ₦5,200, at any
 * quantity, until 6 January ("By January 6th it should auto revert to original price"): it ends at
 * midnight Lagos time as 6 January begins. While it runs, the attachment wholesale offer (also
 * ₦4,900) is not shown, since it would save nothing.
 *
 * The site is pre-built, so prices are fixed per build: any build made from the end time on shows the
 * usual prices (₦5,200 retail, ₦4,900 wholesale from 10 packs). A rebuild is scheduled for just after
 * the end time; any later deploy also reverts it. BUILD_TIME is set in next.config.ts.
 */
export const ATTACHMENT_PROMO_ENDS = "2027-01-06T00:00:00+01:00";
const PROMO = { label: "Christmas promo", price: 4900 } as const;
/** Whether the promo runs at a given moment (ms). */
export const promoRunning = (at: number) => at < Date.parse(ATTACHMENT_PROMO_ENDS);
/** When this build was made: server and browser agree, so prices never differ between them. */
export const BUILT_AT = Number(process.env.BUILD_TIME) || Date.now();
export const ATTACHMENT_PROMO: { label: string; price: number } | null = promoRunning(BUILT_AT) ? PROMO : null;
/** Attachment terms at a given moment: price, the promo (if any) and wholesale (when it saves money). */
export const attachmentTerms = (at: number) => {
  const promo = promoRunning(at) ? PROMO : null;
  const price: number = promo?.price ?? ATTACHMENT_PRICING.price;
  return {
    price,
    promo: promo ? { label: promo.label, was: ATTACHMENT_PRICING.price } : undefined,
    wholesale: ATTACHMENT_PRICING.wholesale.price < price ? { ...ATTACHMENT_PRICING.wholesale } : undefined,
  };
};
const nairaText = (n: number) => `₦${n.toLocaleString("en-NG")}`;
/** Attachment prices in a sentence: the promo while it runs, otherwise retail and wholesale. */
export const attachmentPriceText = () =>
  ATTACHMENT_PROMO
    ? `${nairaText(ATTACHMENT_PROMO.price)} per pack at any quantity during our ${ATTACHMENT_PROMO.label} (usually ${nairaText(ATTACHMENT_PRICING.price)})`
    : `${nairaText(ATTACHMENT_PRICING.price)} per pack, or ${nairaText(ATTACHMENT_PRICING.wholesale.price)} per pack wholesale from ${ATTACHMENT_PRICING.wholesale.min} packs`;
/** The same, short enough for brackets in a description. */
export const attachmentPriceShort = () =>
  ATTACHMENT_PROMO
    ? `${ATTACHMENT_PROMO.label}: ${nairaText(ATTACHMENT_PROMO.price)} per pack, usually ${nairaText(ATTACHMENT_PRICING.price)}`
    : `${nairaText(ATTACHMENT_PRICING.price)} per pack; wholesale ${nairaText(ATTACHMENT_PRICING.wholesale.price)} from ${ATTACHMENT_PRICING.wholesale.min} packs`;
export const LINES: { line: Line; textures: boolean; empty: string }[] = [
  { line: "FUTURA", textures: true, empty: "" },
  {
    line: "Attachments",
    textures: false,
    empty: `Attachments are coming to the catalogue soon: ${attachmentPriceText()}.`,
  },
  { line: "Kinky", textures: false, empty: "Kinky hair is coming to the shop soon." },
  { line: "French curls", textures: false, empty: "French curls are coming to the shop soon." },
];

export interface Bundle {
  /** Stable code: page address and order reference. */
  code: string;
  /** Official colour name from SLAY BRAIDS (null until given). */
  name: string | null;
  /** The colour as it looks in the picture (a description, not a product name). */
  look: string;
  /** The product line (first level of the catalogue). */
  line: Line;
  /** FUTURA only: straight, body wave, spiral curl or curly. Other lines are by colour. */
  texture: Texture | null;
  /** In naira, when SLAY BRAIDS sets it. */
  price: number | null;
  /** What the price buys ("pack"), when SLAY BRAIDS states it. */
  unit?: string;
  /** Wholesale price per unit and the minimum quantity, where offered. */
  wholesale?: { price: number; min: number };
  /** A limited-time price: `price` is the promo price, `was` the usual one. */
  promo?: { label: string; was: number };
  /** Picture sets (public/media/catalogue/<key>-…), the first is the cover. */
  photos: string[];
  /** Bundle videos (8 s loops) by media key. */
  videos: string[];
  /** A bundle video exists (the card's "Video" badge). */
  video: boolean;
}

/** Owner, 13 Dec 2026: "All hair is 15,500 naira". */
export const PRICE_NGN = 15500;
/**
 * FUTURA wholesale: ₦15,000 per bundle from 10 bundles (official wholesalers price list, 21 Dec 2026;
 * it replaces ₦13,500 from 12 bundles, given 16 Dec).
 */
export { FUTURA_WHOLESALE };

/** An attachment: by colour only (no texture), at the attachment prices. */
export const attachment = (
  code: string,
  name: string,
  look: string,
  photos: string[],
  videos: string[] = [],
  at: number = BUILT_AT,
): Bundle => ({
  code,
  name,
  look,
  line: "Attachments",
  texture: null,
  unit: ATTACHMENT_PRICING.unit,
  ...(({ price, promo, wholesale }) => ({ price, ...(promo ? { promo } : {}), ...(wholesale ? { wholesale } : {}) }))(
    attachmentTerms(at),
  ),
  photos,
  videos,
  video: videos.length > 0,
});

const b = (
  code: string,
  name: string | null,
  look: string,
  texture: Texture,
  photos: string[],
  videos: string[] = [],
): Bundle => ({
  code,
  name,
  look,
  line: "FUTURA",
  texture,
  price: PRICE_NGN,
  wholesale: { ...FUTURA_WHOLESALE },
  photos,
  videos,
  video: videos.length > 0,
});

/**
 * Names, merges and removals: owner, 14 Dec 2026.
 * - SB-02: photo and video are the same colour, Honey Bliss.
 * - SB-25: the photo is Sapphire; the video paired with it is another colour, Ashy (SB-29).
 * - SB-03 and SB-27 removed (several colours stacked together, not one bundle).
 * - Bundles the owner named alike with the same texture are one product with all their pictures:
 *   SB-09 + SB-10 (Honey Bliss), SB-15 + SB-16 (Champagne Glow), SB-19 + SB-20 + SB-21 (Amara Magic).
 *   Their old pages redirect to the first code (vercel.json).
 * - SB-11, SB-22 and SB-23 have no name yet.
 */
export const BUNDLES: Bundle[] = [
  b("sb-01", "Copper Brown", "Copper", "Straight", ["sb-01"]),
  b("sb-02", "Honey Bliss", "Jet black", "Straight", ["sb-02"], ["sb-02"]),
  b("sb-04", "Sapphire", "Silver grey", "Straight", ["sb-04"], ["sb-04"]),
  b("sb-05", "Cocoa Queen", "Black", "Body wave", ["sb-05"], ["sb-05"]),
  b("sb-06", "Silver Mist", "Honey blonde with lighter streaks", "Body wave", ["sb-06"], ["sb-06"]),
  b("sb-07", "Nkem Brown", "Copper brown", "Body wave", ["sb-07"], ["sb-07"]),
  b("sb-08", "Cocoa Queen", "Black", "Spiral curl", ["sb-08"], ["sb-08"]),
  b("sb-09", "Honey Bliss", "Dark brown", "Spiral curl", ["sb-09", "sb-10"]),
  b("sb-11", null, "Dark ash brown", "Spiral curl", ["sb-11"]),
  b("sb-12", "Nkem Brown", "Caramel brown", "Spiral curl", ["sb-12"]),
  b("sb-13", "Copper Brown", "Auburn", "Spiral curl", ["sb-13"]),
  b("sb-14", "Ruby", "Copper red", "Spiral curl", ["sb-14"], ["sb-14"]),
  b("sb-15", "Champagne Glow", "Bright orange", "Spiral curl", ["sb-15", "sb-16"], ["sb-15", "sb-16"]),
  b("sb-17", "Violet Dream", "Ash brown", "Spiral curl", ["sb-17"]),
  b("sb-18", "Shadow Blend", "Dark ash grey", "Spiral curl", ["sb-18"]),
  b("sb-19", "Amara Magic", "Ash ombré", "Spiral curl", ["sb-19", "sb-20", "sb-21"]),
  b("sb-22", null, "Ash to blonde, ombré", "Spiral curl", ["sb-22"], ["sb-22"]),
  b("sb-23", null, "Ash blonde", "Spiral curl", ["sb-23"]),
  b("sb-24", "Silver Mist", "Golden blonde", "Spiral curl", ["sb-24"], ["sb-24"]),
  b("sb-25", "Sapphire", "Silver grey", "Spiral curl", ["sb-25"]),
  b("sb-29", "Ashy", "Silver grey", "Spiral curl", ["sb-29"], ["sb-29"]),
  b("sb-26", "Irish Blonde", "Platinum", "Spiral curl", ["sb-26"], ["sb-26"]),
  b("sb-28", "Honey Bliss", "Black", "Curly", ["sb-28"], ["sb-28"]),
  // Attachments (owner, 15 Dec 2026): packs, named by their colour number as on the Drive files
  // ("4_AT", "613_AT", …; "Ginger1b" too). 99_AT and Color99_AT are two takes of the same pack
  // (owner, 15 Dec 2026): one product with both.
  attachment("at-2", "Colour 2", "Darkest brown", ["at-2"], ["at-2"]),
  attachment("at-4", "Colour 4", "Dark brown", ["at-4"], ["at-4"]),
  attachment("at-12", "Colour 12", "Light brown", ["at-12"], ["at-12"]),
  attachment("at-27", "Colour 27", "Honey blonde", ["at-27"], ["at-27"]),
  attachment("at-30", "Colour 30", "Light auburn", ["at-30"], ["at-30"]),
  attachment("at-33", "Colour 33", "Dark auburn", ["at-33"]),
  attachment("at-35", "Colour 35", "Burgundy brown", ["at-35"], ["at-35"]),
  attachment("at-99", "Colour 99", "Black with burgundy", ["at-99", "at-99b"], ["at-99", "at-99b"]),
  attachment("at-530", "Colour 530", "Burgundy", ["at-530"]),
  attachment("at-613", "Colour 613", "Platinum blonde", ["at-613"], ["at-613"]),
  attachment("at-ginger", "Ginger", "Ginger", ["at-ginger"], ["at-ginger"]),
  attachment("at-ginger-1b", "Ginger 1B", "Black and ginger", ["at-ginger-1b"], ["at-ginger-1b"]),
];

/** Old bundle pages that are now part of another bundle, or removed (vercel.json redirects). */
export const MOVED: Record<string, string> = {
  "sb-10": "/hair/sb-09",
  "sb-16": "/hair/sb-15",
  "sb-20": "/hair/sb-19",
  "sb-21": "/hair/sb-19",
  "sb-03": "/shop",
  "sb-27": "/shop",
  "at-99b": "/hair/at-99",
};

export const bundleNumber = (x: Bundle) => x.code.slice(3);
/** The title shown: the official name, or "Colour NN" until names are given. */
export const bundleTitle = (x: Bundle) => x.name ?? `Colour ${bundleNumber(x)}`;
export const bundleCode = (x: Bundle) => x.code.toUpperCase();
/**
 * The line under the title. Until a bundle has its official name, the colour as seen in the
 * picture helps tell bundles apart; once named, only the texture (the description could
 * contradict the name).
 */
export const bundleKind = (x: Bundle) => (x.texture ? `${x.line} · ${x.texture}` : x.line);
export const bundleSubtitle = (x: Bundle) => (x.name ? bundleKind(x) : `${x.look} · ${bundleKind(x)}`);
/** Plain words for the bundle (alt text, messages). */
export const bundleWords = (x: Bundle) => {
  const kind = x.texture ? `${x.line} ${x.texture.toLowerCase()}` : x.line;
  return x.name ? `${x.name}, ${kind}` : `${x.look.toLowerCase()}, ${kind}`;
};
export const bundleHref = (x: Bundle, base = "/") => `${base}hair/${x.code}`;
/** What one unit is: "pack" for attachments, "bundle" otherwise. */
export const unitName = (x: Bundle) => x.unit ?? "bundle";
const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
export const priceLabel = (x: Bundle) =>
  x.price == null ? "Price on request" : `${naira(x.price)}${x.unit ? ` per ${x.unit}` : ""}`;
/** "Wholesale: ₦4,900 per pack, from 25 packs" (or null). */
export const wholesaleLabel = (x: Bundle) =>
  x.wholesale
    ? `Wholesale: ${naira(x.wholesale.price)} per ${unitName(x)}, from ${x.wholesale.min} ${unitName(x)}s`
    : null;
/** WhatsApp message for a wholesale order. */
export const wholesaleOrderText = (x: Bundle) =>
  x.wholesale
    ? `Hello SLAY BRAIDS, I'd like a wholesale order of ${x.line} ${bundleTitle(x)} (${bundleCode(x)}): ${x.wholesale.min} ${unitName(x)}s or more at ${naira(x.wholesale.price)} per ${unitName(x)}.`
    : null;
/** WhatsApp message that names the bundle exactly. */
export const orderText = (x: Bundle) =>
  `Hello SLAY BRAIDS, I'd like to order ${x.line} ${bundleTitle(x)} (${bundleCode(x)}${x.name ? "" : `, ${x.look.toLowerCase()}`}${x.texture ? `, ${x.texture.toLowerCase()}` : ""})${x.price == null ? ". What's the price?" : `, ${priceLabel(x)}.`}`;

export const catalogue = {
  kicker: "The catalogue",
  title: "Shop the hair",
  intro:
    "Our colours, in the hand, exactly as they come. Tap one for a closer look, then order it on WhatsApp.",
  /** Shown on the home page before "Show all". */
  firstShown: 8,
  howToOrder: [
    "Message us on WhatsApp with the colour you want. The order button fills in its code for you.",
    "We confirm your order, how you'll receive it, and payment with you in the chat.",
    "Online checkout is coming soon. Until then, every order is made on WhatsApp.",
  ],
} as const;

/**
 * Collections (the shop's menu and pages, 15 Dec 2026 redesign): one per range. Kinky and French
 * curls are empty until their photos arrive; their pages say so.
 */
export interface Collection {
  slug: string;
  line: Line;
  title: string;
  blurb: string;
  /** Media key of the card picture (null: no picture yet). */
  cover: string | null;
}
export const COLLECTIONS: Collection[] = [
  {
    slug: "futura",
    line: "FUTURA",
    title: "FUTURA",
    blurb:
      `FUTURA by SLAY BRAIDS: straight, body wave, spiral curl and curly. ₦15,500 per bundle, or ${nairaText(FUTURA_WHOLESALE.price)} per bundle wholesale from ${FUTURA_WHOLESALE.min} bundles.`,
    cover: "sb-06",
  },
  {
    slug: "attachments",
    line: "Attachments",
    title: "Attachments",
    blurb: `Braiding hair by the pack: ${attachmentPriceText()}.`,
    cover: "at-613",
  },
  { slug: "kinky", line: "Kinky", title: "Kinky", blurb: "Kinky hair is coming to the shop soon.", cover: null },
  { slug: "french-curls", line: "French curls", title: "French curls", blurb: "French curls are coming to the shop soon.", cover: null },
];
export const collectionOf = (b: Bundle) => COLLECTIONS.find((c) => c.line === b.line)!;
export const findBundle = (code: string) => BUNDLES.find((b) => b.code === code);

/** The bag (15 Dec 2026): what one line costs. Wholesale applies from its minimum quantity. */
export const unitPrice = (b: Bundle, qty: number) =>
  b.wholesale && qty >= b.wholesale.min ? b.wholesale.price : b.price;
export const lineTotal = (b: Bundle, qty: number) => {
  const u = unitPrice(b, qty);
  return u == null ? null : u * qty;
};
export const formatNaira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
/** The WhatsApp message for a whole bag: every line, quantities, totals. */
export const bagOrderText = (lines: { bundle: Bundle; qty: number }[]) => {
  const rows = lines.map(({ bundle: b, qty }) => {
    const t = lineTotal(b, qty);
    const kind = b.texture ? `${b.line} ${b.texture.toLowerCase()}` : b.line;
    const ws = b.wholesale && qty >= b.wholesale.min ? ", wholesale" : b.promo ? `, ${b.promo.label}` : "";
    return `• ${bundleTitle(b)} (${bundleCode(b)}, ${kind}) × ${qty}${t == null ? ", price on request" : ` = ${formatNaira(t)}${ws}`}`;
  });
  const totals = lines.map(({ bundle, qty }) => lineTotal(bundle, qty));
  const total = totals.every((t) => t != null) ? (totals as number[]).reduce((a, b) => a + b, 0) : null;
  return [
    "Hello SLAY BRAIDS, I'd like to order:",
    ...rows,
    total == null ? "Total: to confirm" : `Total: ${formatNaira(total)}`,
    "",
    "Name:",
    "Delivery address or pick-up:",
  ].join("\n");
};
