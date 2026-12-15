"use client";

import { useBag } from "./Bag";

/** "Add to bag" (outlined, as on the cards). */
export function AddToBag({
  code,
  name,
  qty = 1,
  className = "btn btn-outline btn-block",
  label = "Add to bag",
}: {
  code: string;
  /** The product's name, for screen readers ("Add to bag: Honey Bliss"). */
  name?: string;
  qty?: number;
  className?: string;
  label?: string;
}) {
  const bag = useBag();
  return (
    <button type="button" className={className} data-add={code} onClick={() => bag.add(code, qty)}>
      {label}
      {name && <span className="sr-only">: {name}</span>}
    </button>
  );
}
