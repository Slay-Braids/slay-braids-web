"use client";

/** A − n + quantity stepper (Shopify-style), with a typed field for large wholesale quantities. */
export function Qty({
  value,
  onChange,
  label,
  min = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  min?: number;
}) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" className="qty-btn" aria-label="One fewer" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <input
        className="qty-input"
        type="number"
        inputMode="numeric"
        min={min}
        max={999}
        value={value}
        aria-label="Quantity"
        onChange={(e) => {
          const n = Math.floor(Number(e.target.value));
          if (Number.isFinite(n)) onChange(Math.min(999, Math.max(min, n)));
        }}
      />
      <button type="button" className="qty-btn" aria-label="One more" onClick={() => onChange(Math.min(999, value + 1))}>
        +
      </button>
    </div>
  );
}
