/**
 * The SLAY BRAIDS hair catalogue (owner request, 13 Dec 2026): every bundle in the owner's
 * bundle photographs and videos (Drive, 8–13 Dec 2026). Media: scripts/encode-catalogue.mjs.
 *
 * What is NOT invented here:
 * - `name` stays null until SLAY BRAIDS sends the official colour names (the owner will). Until
 *   then a bundle is shown as "Colour NN", with a plain description of what the picture shows
 *   (`look`: colour as seen, `texture`: straight, body wave, spiral curl, curly).
 * - `price`: ₦15,500 for every bundle (owner, 13 Dec 2026: "All hair is 15,500 naira"). The order
 *   button opens WhatsApp with the bundle's code. A bundle without a price says "Price on request".
 * - No fibre, length, weight or care claims are made per bundle.
 *
 * Ready for online ordering later (Paystack): each bundle has a stable code (`sb-01`…), a slug
 * for its page and a `price` field; a cart and checkout can be added without changing pages.
 */
export type Texture = "Straight" | "Body wave" | "Spiral curl" | "Curly";
export const TEXTURES: Texture[] = ["Straight", "Body wave", "Spiral curl", "Curly"];

export interface Bundle {
  /** Stable code: page address and order reference. */
  code: string;
  /** Official colour name from SLAY BRAIDS (to come). */
  name: string | null;
  /** The colour as it looks in the picture (a description, not a product name). */
  look: string;
  texture: Texture;
  /** In naira, when SLAY BRAIDS sets it. */
  price: number | null;
  /** A bundle video (8 s loop) exists. */
  video: boolean;
}

/** Owner, 13 Dec 2026: "All hair is 15,500 naira". */
export const PRICE_NGN = 15500;

const b = (n: number, look: string, texture: Texture, video = false): Bundle => ({
  code: `sb-${String(n).padStart(2, "0")}`,
  name: null,
  look,
  texture,
  price: PRICE_NGN,
  video,
});

export const BUNDLES: Bundle[] = [
  b(1, "Copper", "Straight"),
  b(2, "Jet black", "Straight", true),
  b(3, "Black with copper streaks", "Straight"),
  b(4, "Silver grey", "Straight", true),
  b(5, "Black", "Body wave", true),
  b(6, "Honey blonde with lighter streaks", "Body wave", true),
  b(7, "Copper brown", "Body wave", true),
  b(8, "Black", "Spiral curl", true),
  b(9, "Dark brown", "Spiral curl"),
  b(10, "Chocolate brown", "Spiral curl"),
  b(11, "Dark ash brown", "Spiral curl"),
  b(12, "Caramel brown", "Spiral curl"),
  b(13, "Auburn", "Spiral curl"),
  b(14, "Copper red", "Spiral curl", true),
  b(15, "Bright orange", "Spiral curl", true),
  b(16, "Ginger orange", "Spiral curl", true),
  b(17, "Ash brown", "Spiral curl"),
  b(18, "Dark ash grey", "Spiral curl"),
  b(19, "Black to ash, ombré", "Spiral curl"),
  b(20, "Dark root to ash, ombré", "Spiral curl"),
  b(21, "Ash with dark roots", "Spiral curl"),
  b(22, "Ash to blonde, ombré", "Spiral curl", true),
  b(23, "Ash blonde", "Spiral curl"),
  b(24, "Golden blonde", "Spiral curl", true),
  b(25, "Silver grey", "Spiral curl", true),
  b(26, "Platinum", "Spiral curl", true),
  b(27, "Black to gold, ombré", "Curly", true),
  b(28, "Black", "Curly", true),
];

export const bundleNumber = (x: Bundle) => x.code.slice(3);
/** The title shown: the official name, or "Colour NN" until names are given. */
export const bundleTitle = (x: Bundle) => x.name ?? `Colour ${bundleNumber(x)}`;
export const bundleCode = (x: Bundle) => x.code.toUpperCase();
export const bundleHref = (x: Bundle, base = "/") => `${base}hair/${x.code}`;
export const priceLabel = (x: Bundle) =>
  x.price == null ? "Price on request" : `₦${x.price.toLocaleString("en-NG")}`;
/** WhatsApp message that names the bundle exactly. */
export const orderText = (x: Bundle) =>
  `Hello SLAY BRAIDS, I'd like to order ${bundleTitle(x)} (${bundleCode(x)}, ${x.look.toLowerCase()}, ${x.texture.toLowerCase()})${x.price == null ? ". What's the price?" : `, ${priceLabel(x)}.`}`;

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
