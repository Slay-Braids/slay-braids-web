"use client";

import { useState } from "react";
import { bagOrderText, formatNaira, lineTotal, unitName, unitPrice, type Bundle } from "@/content/catalogue";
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
        Quantity ({unitName(b)}s)
      </p>
      <Qty value={qty} onChange={setQty} label="Quantity" />
      {qty > 1 && u != null && (
        <p className="buybox-total" data-buy-total>
          {qty} × {formatNaira(u)} = <strong>{formatNaira(t!)}</strong>
          {wholesale && <span className="bag-tag">Wholesale price</span>}
          {!wholesale && b.promo && <span className="bag-tag">{b.promo.label}</span>}
        </p>
      )}
      {b.wholesale && !wholesale && qty > 1 && (
        <p className="buybox-hint">
          Add {b.wholesale.min - qty} more for the wholesale price ({formatNaira(b.wholesale.price)} per {unitName(b)}).
        </p>
      )}
      {b.promo && b.price != null && (
        <div className="ws-box is-promo" data-promo>
          <p className="ws-box-title">
            <span className="ws-dot" aria-hidden="true" />
            {b.promo.label}
          </p>
          <p className="ws-box-text">
            <strong>{formatNaira(b.price)}</strong> per {unitName(b)} at any quantity (usually {formatNaira(b.promo.was)}).
          </p>
        </div>
      )}
      {b.wholesale && (
        <div className="ws-box" data-wholesale>
          <p className="ws-box-title">
            <span className="ws-dot" aria-hidden="true" />
            Wholesale available
          </p>
          <p className="ws-box-text">
            <strong>{formatNaira(b.wholesale.price)}</strong> per {unitName(b)} when you buy {b.wholesale.min} or more{" "}
            {unitName(b)}s (instead of {formatNaira(b.price!)}).
          </p>
          {wholesale ? (
            <p className="ws-box-ok">✓ Wholesale price applied</p>
          ) : (
            <button type="button" className="ws-box-btn" onClick={() => setQty(b.wholesale!.min)} data-buy-wholesale>
              Buy wholesale: {b.wholesale.min} {unitName(b)}s
            </button>
          )}
        </div>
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
