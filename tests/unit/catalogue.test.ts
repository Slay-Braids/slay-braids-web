import { describe, expect, it } from "vitest";
import { TRADE_PRICES, WHOLESALE_MIN } from "@/content/trade";
import { ATTACHMENT_PROMO, BUNDLES, COLLECTIONS, LINES, attachment, attachmentPriceText, promoRunning, bagOrderText, findBundle, lineTotal, orderText, priceLabel, unitPrice, wholesaleLabel, wholesaleOrderText } from "@/content/catalogue";

describe("catalogue prices (owner)", () => {
  it("FUTURA: every bundle ₦15,500; wholesale ₦15,000 per bundle from 10 bundles (official list)", () => {
    for (const b of BUNDLES.filter((x) => x.line === "FUTURA")) {
      expect(priceLabel(b)).toBe("₦15,500");
      expect(wholesaleLabel(b)).toBe("Wholesale: ₦15,000 per bundle, from 10 bundles");
    }
  });
  // Christmas promo: until midnight in Lagos as 6 January 2027 begins.
  const LAST_MINUTE = Date.parse("2027-01-05T23:59:00+01:00");
  const ENDED = Date.parse("2027-01-06T00:00:00+01:00");
  it("Attachments, Christmas promo: ₦4,900 per pack at any quantity (usually ₦5,200), no separate wholesale", () => {
    expect(promoRunning(LAST_MINUTE)).toBe(true);
    const a = attachment("at-01", "Honey Bliss", "Honey", ["at-01"], [], LAST_MINUTE);
    expect(a.line).toBe("Attachments");
    expect(a.texture).toBeNull();
    expect(priceLabel(a)).toBe("₦4,900 per pack");
    expect(a.promo).toEqual({ label: "Christmas promo", was: 5200 });
    expect(a.wholesale).toBeUndefined();
    expect(wholesaleLabel(a)).toBeNull();
    expect(wholesaleOrderText(a)).toBeNull();
    expect(orderText(a)).toContain("Attachments Honey Bliss (AT-01), ₦4,900 per pack.");
  });
  it("Attachments from 6 January: back to ₦5,200 per pack, ₦4,900 wholesale from 25 packs", () => {
    expect(promoRunning(ENDED)).toBe(false);
    const a = attachment("at-01", "Honey Bliss", "Honey", ["at-01"], [], ENDED);
    expect(priceLabel(a)).toBe("₦5,200 per pack");
    expect(a.promo).toBeUndefined();
    expect(wholesaleLabel(a)).toBe("Wholesale: ₦4,900 per pack, from 25 packs");
    expect(orderText(a)).toContain("Attachments Honey Bliss (AT-01), ₦5,200 per pack.");
    expect(wholesaleOrderText(a)).toContain("25 packs or more at ₦4,900 per pack");
  });
  it("the catalogue follows the promo dates", () => {
    const price = ATTACHMENT_PROMO ? 4900 : 5200;
    for (const b of BUNDLES.filter((x) => x.line === "Attachments")) expect(b.price).toBe(price);
    for (const b of BUNDLES.filter((x) => x.line === "FUTURA")) expect(b.promo).toBeUndefined();
    expect(attachmentPriceText()).toBe(
      ATTACHMENT_PROMO
        ? "₦4,900 per pack at any quantity during our Christmas promo (usually ₦5,200)"
        : "₦5,200 per pack, or ₦4,900 per pack wholesale from 25 packs",
    );
  });
});

describe("bag pricing and the WhatsApp order", () => {
  const futura = findBundle("sb-02")!;
  const at = findBundle("at-613")!;
  it("wholesale: FUTURA ₦15,000 from 10 bundles; attachments ₦4,900 from 25 packs (any quantity in the promo)", () => {
    expect(unitPrice(at, 24)).toBe(ATTACHMENT_PROMO ? 4900 : 5200);
    expect(unitPrice(at, 25)).toBe(4900);
    expect(lineTotal(at, 25)).toBe(122500);
    expect(unitPrice(futura, 9)).toBe(15500);
    expect(unitPrice(futura, 10)).toBe(15000);
    expect(lineTotal(futura, 10)).toBe(150000);
    expect(lineTotal(futura, 2)).toBe(31000);
  });
  it("writes the whole bag into the order text with a total", () => {
    const t = bagOrderText([
      { bundle: futura, qty: 2 },
      { bundle: at, qty: 25 },
    ]);
    expect(t).toContain("Honey Bliss (SB-02, FUTURA straight) × 2 = ₦31,000");
    expect(t).toContain(`× 25 = ₦122,500, ${ATTACHMENT_PROMO ? "Christmas promo" : "wholesale"}`);
    expect(t).toContain("Total: ₦153,500");
    expect(t).toContain("Delivery address or pick-up:");
  });
  it("every collection points at a real line, and its cover exists", () => {
    for (const c of COLLECTIONS) {
      expect(LINES.map((l) => l.line)).toContain(c.line);
      if (c.cover) expect(findBundle(c.cover)?.line).toBe(c.line);
    }
  });
});

describe("official trade price lists (SLAY LTD, 21 Dec 2026)", () => {
  it("wholesalers (FUTURA from 10, the rest from 25 pieces) and distributors", () => {
    expect(WHOLESALE_MIN).toBe(25);
    expect(TRADE_PRICES.map((r) => [r.product, r.wholesale, r.min, r.distributor])).toEqual([
      ["FUTURA", 15000, 10, 15000],
      ["Attachments", 4900, 25, 4900],
      ["Kinky", 4000, 25, 4000],
      ["French curls 24″", 6500, 25, 6300],
      ["French curls 16″", 5900, 25, 5700],
      ["French curls 10″", 5500, 25, 5300],
    ]);
  });
});
