import { describe, expect, it } from "vitest";
import { BUNDLES, attachment, orderText, priceLabel, wholesaleLabel, wholesaleOrderText } from "@/content/catalogue";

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
