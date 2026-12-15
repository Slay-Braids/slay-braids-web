"use client";

import { useEffect, useState } from "react";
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
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(t);
  }, [added]);
  return (
    <button
      type="button"
      className={className}
      data-add={code}
      data-added={added || undefined}
      onClick={() => {
        bag.add(code, qty);
        setAdded(true);
      }}
    >
      {added ? "Added ✓" : label}
      {name && <span className="sr-only">: {name}</span>}
    </button>
  );
}
