"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BUNDLES, LINES, TEXTURES, bundleTitle, type Bundle, type Line } from "@/content/catalogue";
import { contact } from "@/content/site";
import { ProductCard } from "./ProductCard";

type Sort = "featured" | "name" | "price-asc" | "price-desc";

/**
 * "Filter and sort" and the product grid (Shop all, and each collection with its range fixed).
 * FUTURA filters by texture too.
 */
export function ShopBrowser({ fixedLine }: { fixedLine?: Line }) {
  const [line, setLine] = useState<Line | "all">(fixedLine ?? "all");
  const [texture, setTexture] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [open, setOpen] = useState(false);

  const items = useMemo(() => {
    let list: Bundle[] = BUNDLES.filter((b) => (line === "all" || b.line === line) && (texture === "all" || b.texture === texture));
    const name = (b: Bundle) => bundleTitle(b).toLowerCase();
    if (sort === "name") list = [...list].sort((a, b) => name(a).localeCompare(name(b)));
    if (sort === "price-asc") list = [...list].sort((a, b) => (a.price ?? 1e12) - (b.price ?? 1e12));
    if (sort === "price-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    return list;
  }, [line, texture, sort]);

  const showTextures = line === "FUTURA";
  const empty = LINES.find((l) => l.line === line)?.empty;

  return (
    <div className="browser">
      <div className="browser-bar">
        <button type="button" className="filter-toggle" aria-expanded={open} aria-controls="filters" onClick={() => setOpen((v) => !v)}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16" cy="7" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="10" cy="17" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          Filter and sort
        </button>
        <p className="browser-count" aria-live="polite" data-count>
          {items.length} {items.length === 1 ? "product" : "products"}
        </p>
      </div>
      <div id="filters" className="filters" data-open={open}>
        {!fixedLine && (
          <fieldset className="filter-group">
            <legend>Range</legend>
            <div className="chips">
              {(["all", ...LINES.map((l) => l.line)] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  className="chip"
                  aria-pressed={line === l}
                  data-range={l}
                  onClick={() => {
                    setLine(l);
                    setTexture("all");
                  }}
                >
                  {l === "all" ? "All" : l}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {showTextures && (
          <fieldset className="filter-group">
            <legend>Texture</legend>
            <div className="chips">
              {["all", ...TEXTURES].map((t) => (
                <button key={t} type="button" className="chip" aria-pressed={texture === t} data-texture-filter={t} onClick={() => setTexture(t)}>
                  {t === "all" ? "All textures" : t}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <label className="filter-group sort">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} data-sort>
            <option value="featured">Featured</option>
            <option value="name">Name, A–Z</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
          </select>
        </label>
      </div>
      {items.length === 0 ? (
        <div className="empty-range" data-empty>
          <p>{empty ?? "Nothing here yet."}</p>
          <p>
            Buying for a salon or shop? <Link href="/wholesale">See wholesale and distributor prices</Link>.
          </p>
          <a
            className="btn btn-solid"
            href={`https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(`Hello SLAY BRAIDS, what ${line === "all" ? "hair" : line.toLowerCase()} do you have?`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask us on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
          </a>
        </div>
      ) : (
        <ul className="grid">
          {items.map((b, i) => (
            <ProductCard key={b.code} bundle={b} eager={i < 4} />
          ))}
        </ul>
      )}
    </div>
  );
}
