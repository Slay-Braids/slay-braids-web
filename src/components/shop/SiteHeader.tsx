"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ATTACHMENT_PRICING,
  ATTACHMENT_PROMO,
  BUNDLES,
  COLLECTIONS,
  FUTURA_WHOLESALE,
  bundleCode,
  bundleHref,
  bundleKind,
  bundleTitle,
  formatNaira,
  priceLabel,
} from "@/content/catalogue";
import { contact, whatsappHref } from "@/content/site";
import { BundlePicture } from "../catalogue/BundleMedia";
import { useBag } from "./Bag";
import { BagView } from "./BagView";

const Icon = {
  search: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  bag: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M5 8h14l-1 12H6L5 8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
  menu: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
};

/** The announcement bar's messages (owner-confirmed facts only); they scroll by in a loop. */
const ANNOUNCE = [
  ...(ATTACHMENT_PROMO
    ? [`${ATTACHMENT_PROMO.label}: attachments ${formatNaira(ATTACHMENT_PROMO.price)} per pack (usually ${formatNaira(ATTACHMENT_PRICING.price)})`]
    : []),
  `Order on WhatsApp: ${contact.whatsapp.display}`,
  `Wholesale FUTURA: ${formatNaira(FUTURA_WHOLESALE.price)} per bundle from ${FUTURA_WHOLESALE.min} bundles`,
  ...(ATTACHMENT_PROMO
    ? []
    : [`Wholesale attachments: ${formatNaira(ATTACHMENT_PRICING.wholesale.price)} per pack from ${ATTACHMENT_PRICING.wholesale.min} packs`]),
  "Distributors: see our official price list",
  "FUTURA by SLAY BRAIDS: ₦15,500 per bundle",
];

/** The announcement bar, the header (logo, menu, search, bag) and their panels. */
export function SiteHeader() {
  const bag = useBag();
  const menuRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLDialogElement>(null);
  const bagRef = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [collOpen, setCollOpen] = useState(false);

  // The bag drawer follows the bag's open state (adding a product opens it).
  useEffect(() => {
    const d = bagRef.current;
    if (!d) return;
    if (bag.open && !d.open) d.showModal();
    if (!bag.open && d.open) d.close();
  }, [bag.open]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const inTitle = (b: (typeof BUNDLES)[number]) => (bundleTitle(b).toLowerCase().includes(t) ? 0 : 1);
    return BUNDLES.filter((b) =>
      [bundleTitle(b), b.code, b.look, b.line, b.texture ?? ""].join(" ").toLowerCase().includes(t),
    )
      .sort((a, b) => inTitle(a) - inTitle(b))
      .slice(0, 12);
  }, [q]);

  const closeAll = () => {
    menuRef.current?.close();
    searchRef.current?.close();
    bag.setOpen(false);
  };

  return (
    <>
      <div className="announce">
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <span className="sr-only">
            {ANNOUNCE.join(". ")}. (Opens WhatsApp.)
          </span>
          <span className="announce-track" aria-hidden="true">
            {[0, 1].map((k) => (
              <span className="announce-set" key={k}>
                {ANNOUNCE.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
            ))}
          </span>
        </a>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="icon-btn menu-toggle" aria-label="Menu" onClick={() => menuRef.current?.showModal()}>
            {Icon.menu}
          </button>
          <Link href="/" className="brand" aria-label="SLAY BRAIDS, home">
            <picture>
              <source type="image/webp" srcSet="/media/brand/logo-card-96.webp 1x, /media/brand/logo-card-192.webp 2x" />
              <img src="/media/brand/logo-card-96.png" alt="" width={133} height={96} />
            </picture>
          </Link>
          <nav className="main-nav" aria-label="Main">
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/shop">Shop all</Link>
              </li>
              <li
                className="has-sub"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setCollOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setCollOpen(false);
                }}
              >
                <button type="button" aria-expanded={collOpen} aria-controls="nav-collections" onClick={() => setCollOpen((v) => !v)}>
                  Collections <span aria-hidden="true">▾</span>
                </button>
                <ul id="nav-collections" className="sub" hidden={!collOpen}>
                  {COLLECTIONS.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/collections/${c.slug}`} onClick={() => setCollOpen(false)}>
                        {c.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
              <li>
                <Link href="/wholesale">Wholesale</Link>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </nav>
          <div className="header-icons">
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => searchRef.current?.showModal()}>
              {Icon.search}
            </button>
            <button type="button" className="icon-btn bag-btn" aria-label={`Bag, ${bag.count} item${bag.count === 1 ? "" : "s"}`} onClick={() => bag.setOpen(true)}>
              {Icon.bag}
              {bag.count > 0 && (
                <span className="bag-count" aria-hidden="true" data-bag-count key={bag.count}>
                  {bag.count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Phones: the menu. */}
      <dialog ref={menuRef} className="drawer drawer-left" aria-label="Menu" data-lenis-prevent>
        <div className="drawer-head">
          <p className="drawer-title">Menu</p>
          <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => menuRef.current?.close()}>
            {Icon.close}
          </button>
        </div>
        <nav aria-label="Menu">
          <ul className="drawer-nav">
            <li>
              <Link href="/" onClick={closeAll}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" onClick={closeAll}>
                Shop all
              </Link>
            </li>
            {COLLECTIONS.map((c) => (
              <li key={c.slug} className="drawer-sub">
                <Link href={`/collections/${c.slug}`} onClick={closeAll}>
                  {c.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/wholesale" onClick={closeAll}>
                Wholesale &amp; distributors
              </Link>
            </li>
            <li>
              <Link href="/about" onClick={closeAll}>
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" onClick={closeAll}>
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </dialog>

      {/* Search across every product. */}
      <dialog ref={searchRef} className="search-panel" aria-label="Search" data-lenis-prevent>
        <div className="search-inner">
          <label className="search-field">
            <span className="sr-only">Search the shop</span>
            {Icon.search}
            <input
              type="search"
              placeholder="Search colours, codes, ranges"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoFocus
            />
          </label>
          <button type="button" className="icon-btn" aria-label="Close search" onClick={() => searchRef.current?.close()}>
            {Icon.close}
          </button>
        </div>
        {q.trim() !== "" && (
          <div className="search-results" aria-live="polite">
            {results.length === 0 ? (
              <p className="search-none">No results for “{q.trim()}”.</p>
            ) : (
              <ul>
                {results.map((b) => (
                  <li key={b.code}>
                    <Link href={bundleHref(b)} onClick={closeAll}>
                      <BundlePicture bundle={b} sizes="56px" alt="" />
                      <span>
                        <strong>{bundleTitle(b)}</strong>
                        <small>
                          {bundleKind(b)} · {bundleCode(b)} · {priceLabel(b)}
                        </small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </dialog>

      {/* The bag. */}
      <dialog ref={bagRef} className="drawer drawer-right" aria-label="Bag" onClose={() => bag.setOpen(false)} data-lenis-prevent>
        <div className="drawer-head">
          <p className="drawer-title">Your bag</p>
          <button type="button" className="icon-btn" aria-label="Close bag" onClick={() => bag.setOpen(false)}>
            {Icon.close}
          </button>
        </div>
        <BagView onNavigate={() => bag.setOpen(false)} />
      </dialog>
    </>
  );
}
