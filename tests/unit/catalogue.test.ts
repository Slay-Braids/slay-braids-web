import { describe, expect, it } from "vitest";
import { BUNDLES, COLLECTIONS, LINES, attachment, bagOrderText, findBundle, lineTotal, orderText, priceLabel, unitPrice, wholesaleLabel, wholesaleOrderText } from "@/content/catalogue";

describe("catalogue prices (owner)", () => {
  it("FUTURA: every bundle ₦15,500; wholesale ₦13,500 per bundle from 12 bundles", () => {
    for (const b of BUNDLES.filter((x) => x.line === "FUTURA")) {
      expect(priceLabel(b)).toBe("₦15,500");
      expect(wholesaleLabel(b)).toBe("Wholesale: ₦13,500 per bundle, from 12 bundles");
    }
  });
  it("Attachments: ₦5,200 per pack retail, ₦4,900 per pack wholesale from 25 packs", () => {
    const a = attachment("at-01", "Honey Bliss", "Honey", ["at-01"]);
    expect(a.line).toBe("Attachments");
    expect(a.texture).toBeNull();
    expect(priceLabel(a)).toBe("₦5,200 per pack");
    expect(wholesaleLabel(a)).toBe("Wholesale: ₦4,900 per pack, from 25 packs");
    expect(orderText(a)).toContain("Attachments Honey Bliss (AT-01), ₦5,200 per pack.");
    expect(wholesaleOrderText(a)).toContain("25 packs or more at ₦4,900 per pack");
  });
});

describe("bag pricing and the WhatsApp order", () => {
  const futura = findBundle("sb-02")!;
  const at = findBundle("at-613")!;
  it("switches to wholesale at the minimum: 25 packs of attachments, 12 FUTURA bundles", () => {
    expect(unitPrice(at, 24)).toBe(5200);
    expect(unitPrice(at, 25)).toBe(4900);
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
    expect(t).toContain("× 25 = ₦122,500, wholesale");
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
