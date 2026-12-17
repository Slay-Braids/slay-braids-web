import { describe, expect, it } from "vitest";
import { ATTACHMENT_PROMO, BUNDLES, COLLECTIONS, LINES, attachment, attachmentPriceText, bagOrderText, findBundle, lineTotal, orderText, priceLabel, unitPrice, wholesaleLabel, wholesaleOrderText } from "@/content/catalogue";

describe("catalogue prices (owner)", () => {
  it("FUTURA: every bundle ₦15,500; wholesale ₦13,500 per bundle from 12 bundles", () => {
    for (const b of BUNDLES.filter((x) => x.line === "FUTURA")) {
      expect(priceLabel(b)).toBe("₦15,500");
      expect(wholesaleLabel(b)).toBe("Wholesale: ₦13,500 per bundle, from 12 bundles");
    }
  });
  it("Attachments, Christmas promo: ₦4,900 per pack at any quantity (usually ₦5,200), no separate wholesale", () => {
    expect(ATTACHMENT_PROMO).toEqual({ label: "Christmas promo", price: 4900 });
    const a = attachment("at-01", "Honey Bliss", "Honey", ["at-01"]);
    expect(a.line).toBe("Attachments");
    expect(a.texture).toBeNull();
    expect(priceLabel(a)).toBe("₦4,900 per pack");
    expect(a.promo).toEqual({ label: "Christmas promo", was: 5200 });
    expect(a.wholesale).toBeUndefined();
    expect(wholesaleLabel(a)).toBeNull();
    expect(wholesaleOrderText(a)).toBeNull();
    expect(orderText(a)).toContain("Attachments Honey Bliss (AT-01), ₦4,900 per pack.");
    expect(attachmentPriceText()).toBe("₦4,900 per pack at any quantity during our Christmas promo (usually ₦5,200)");
    for (const b of BUNDLES.filter((x) => x.line === "Attachments")) expect(b.price).toBe(4900);
    for (const b of BUNDLES.filter((x) => x.line === "FUTURA")) expect(b.promo).toBeUndefined();
  });
});

describe("bag pricing and the WhatsApp order", () => {
  const futura = findBundle("sb-02")!;
  const at = findBundle("at-613")!;
  it("FUTURA switches to wholesale at 12 bundles; promo attachments are ₦4,900 at any quantity", () => {
    expect(unitPrice(at, 1)).toBe(4900);
    expect(unitPrice(at, 24)).toBe(4900);
    expect(lineTotal(at, 25)).toBe(122500);
    expect(unitPrice(futura, 11)).toBe(15500);
    expect(unitPrice(futura, 12)).toBe(13500);
    expect(lineTotal(futura, 12)).toBe(162000);
    expect(lineTotal(futura, 2)).toBe(31000);
  });
  it("writes the whole bag into the order text with a total", () => {
    const t = bagOrderText([
      { bundle: futura, qty: 2 },
      { bundle: at, qty: 25 },
    ]);
    expect(t).toContain("Honey Bliss (SB-02, FUTURA straight) × 2 = ₦31,000");
    expect(t).toContain("× 25 = ₦122,500, Christmas promo");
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
