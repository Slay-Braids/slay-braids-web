"use client";

import Link from "next/link";
import { bagOrderText, bundleCode, bundleHref, bundleKind, bundleTitle, formatNaira, lineTotal, unitPrice, unitName } from "@/content/catalogue";
import { contact } from "@/content/site";
import { BundlePicture } from "../catalogue/BundleMedia";
import { useBag } from "./Bag";
import { Qty } from "./Qty";

/** The bag's contents, totals and checkout (in the drawer and on /bag). */
export function BagView({ onNavigate }: { onNavigate?: () => void }) {
  const { lines, setQty, remove } = useBag();
  if (!lines.length)
    return (
      <div className="bag-empty">
        <p>Your bag is empty.</p>
        <Link href="/shop" className="btn btn-solid" onClick={onNavigate}>
          Continue shopping
        </Link>
      </div>
    );
  const totals = lines.map((l) => lineTotal(l.bundle, l.qty));
  const total = totals.every((t) => t != null) ? (totals as number[]).reduce((a, b) => a + b, 0) : null;
  const checkout = `https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(bagOrderText(lines))}`;
  return (
    <div className="bag">
      <ul className="bag-lines">
        {lines.map(({ bundle: b, qty }) => {
          const u = unitPrice(b, qty);
          const wholesale = b.wholesale && qty >= b.wholesale.min;
          const t = lineTotal(b, qty);
          return (
            <li key={b.code} className="bag-line" data-bag-line={b.code}>
              <Link href={bundleHref(b)} className="bag-thumb" onClick={onNavigate} tabIndex={-1} aria-hidden="true">
                <BundlePicture bundle={b} sizes="80px" alt="" />
              </Link>
              <div className="bag-info">
                <Link href={bundleHref(b)} className="bag-name" onClick={onNavigate}>
                  {bundleTitle(b)}
                </Link>
                <p className="bag-meta">
                  {bundleKind(b)} · {bundleCode(b)}
                </p>
                <p className="bag-unit">
                  {u == null ? "Price on request" : `${formatNaira(u)} per ${unitName(b)}`}
                  {wholesale && <span className="bag-tag">Wholesale</span>}
                  {!wholesale && b.promo && <span className="bag-tag">{b.promo.label}</span>}
                </p>
                {b.wholesale && !wholesale && (
                  <p className="bag-hint">
                    Wholesale {formatNaira(b.wholesale.price)} per {unitName(b)} from {b.wholesale.min} {unitName(b)}s: add{" "}
                    {b.wholesale.min - qty} more
                  </p>
                )}
                <div className="bag-row">
                  <Qty value={qty} onChange={(n) => setQty(b.code, n)} label={`Quantity of ${bundleTitle(b)}`} />
                  <button type="button" className="bag-remove" onClick={() => remove(b.code)}>
                    Remove<span className="sr-only"> {bundleTitle(b)}</span>
                  </button>
                </div>
              </div>
              <p className="bag-total" data-line-total>
                {t == null ? "—" : formatNaira(t)}
              </p>
            </li>
          );
        })}
      </ul>
      <div className="bag-foot">
        <p className="bag-sum">
          <span>Total</span>
          <strong data-bag-total>{total == null ? "To confirm" : formatNaira(total)}</strong>
        </p>
        <p className="bag-note">We confirm delivery or pick-up, and payment, with you on WhatsApp.</p>
        <a href={checkout} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-block" data-checkout>
          Checkout on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
      </div>
    </div>
  );
}
