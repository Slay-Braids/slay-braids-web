"use client";

import { useState } from "react";
import { bagOrderText, formatNaira, lineTotal, unitPrice, type Bundle } from "@/content/catalogue";
import { contact } from "@/content/site";
import { useBag } from "./Bag";
import { Qty } from "./Qty";

/** Quantity, "Add to bag" and "Buy it now" (straight to WhatsApp with this bundle and quantity). */
export function BuyBox({ bundle: b }: { bundle: Bundle }) {
  const [qty, setQty] = useState(1);
  const bag = useBag();
  const u = unitPrice(b, qty);
  const t = lineTotal(b, qty);
  const wholesale = b.wholesale && qty >= b.wholesale.min;
  const buyNow = `https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(bagOrderText([{ bundle: b, qty }]))}`;
  return (
    <div className="buybox">
      <p className="buybox-label" id="qty-label">
        Quantity{b.unit ? ` (${b.unit}s)` : ""}
      </p>
      <Qty value={qty} onChange={setQty} label="Quantity" />
      {qty > 1 && u != null && (
        <p className="buybox-total" data-buy-total>
          {qty} × {formatNaira(u)} = <strong>{formatNaira(t!)}</strong>
          {wholesale && <span className="bag-tag">Wholesale price</span>}
        </p>
      )}
      {b.wholesale && !wholesale && qty > 1 && (
        <p className="buybox-hint">
          Add {b.wholesale.min - qty} more for the wholesale price ({formatNaira(b.wholesale.price)} per {b.unit}).
        </p>
      )}
      <button type="button" className="btn btn-outline btn-block" data-add={b.code} onClick={() => bag.add(b.code, qty)}>
        Add to bag
      </button>
      <a href={buyNow} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-block" data-buy-now>
        Buy it now<span className="sr-only"> on WhatsApp (opens WhatsApp)</span>
      </a>
      <p className="buybox-note">Buy it now sends your order to SLAY BRAIDS on WhatsApp. Online payment is coming soon.</p>
    </div>
  );
}
