import { describe, expect, it } from "vitest";
import { BUNDLES, COLLECTIONS, LINES, attachment, bagOrderText, findBundle, lineTotal, orderText, priceLabel, unitPrice, wholesaleLabel, wholesaleOrderText } from "@/content/catalogue";

describe("catalogue prices (owner)", () => {
  it("FUTURA: every bundle ₦15,500, no wholesale", () => {
    for (const b of BUNDLES.filter((x) => x.line === "FUTURA")) {
      expect(priceLabel(b)).toBe("₦15,500");
      expect(wholesaleLabel(b)).toBeNull();
    }
  });
  it("Attachments: ₦5,200 per pack retail, ₦4,700 per pack wholesale from 25 packs", () => {
    const a = attachment("at-01", "Honey Bliss", "Honey", ["at-01"]);
    expect(a.line).toBe("Attachments");
    expect(a.texture).toBeNull();
    expect(priceLabel(a)).toBe("₦5,200 per pack");
    expect(wholesaleLabel(a)).toBe("Wholesale: ₦4,700 per pack, from 25 packs");
    expect(orderText(a)).toContain("Attachments Honey Bliss (AT-01), ₦5,200 per pack.");
    expect(wholesaleOrderText(a)).toContain("25 packs or more at ₦4,700 per pack");
  });
});

describe("bag pricing and the WhatsApp order", () => {
  const futura = findBundle("sb-02")!;
  const at = findBundle("at-613")!;
  it("switches attachments to wholesale at 25 packs, never FUTURA", () => {
    expect(unitPrice(at, 24)).toBe(5200);
    expect(unitPrice(at, 25)).toBe(4700);
    expect(lineTotal(at, 25)).toBe(117500);
    expect(unitPrice(futura, 50)).toBe(15500);
    expect(lineTotal(futura, 2)).toBe(31000);
  });
  it("writes the whole bag into the order text with a total", () => {
    const t = bagOrderText([
      { bundle: futura, qty: 2 },
      { bundle: at, qty: 25 },
    ]);
    expect(t).toContain("Honey Bliss (SB-02, FUTURA straight) × 2 = ₦31,000");
    expect(t).toContain("× 25 = ₦117,500, wholesale");
    expect(t).toContain("Total: ₦148,500");
    expect(t).toContain("Delivery address or pick-up:");
  });
  it("every collection points at a real line, and its cover exists", () => {
    for (const c of COLLECTIONS) {
      expect(LINES.map((l) => l.line)).toContain(c.line);
      if (c.cover) expect(findBundle(c.cover)?.line).toBe(c.line);
    }
  });
});
