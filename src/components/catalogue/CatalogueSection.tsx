import { BUNDLES, LINES, TEXTURES, bundleCode, bundleHref, bundleSubtitle, bundleTitle, catalogue, priceLabel } from "@/content/catalogue";
import { contact } from "@/content/site";
import { BundlePicture } from "./BundleMedia";

/**
 * Section 2 of the home page, straight after the hero: the hair catalogue. Every bundle links to
 * its own page (/hair/<code>) with the full view, about, details, price and the order button.
 * Filters (owner, 14 Dec 2026): the product line first (All, FUTURA, Attachments, Kinky, French
 * curls); FUTURA then filters by texture. A line with nothing photographed yet says so and points
 * to WhatsApp. Filters and "Show all" work once JavaScript runs (interactions.ts: initCatalogue);
 * without it, every bundle is listed.
 *
 * In the immersive view this section is opaque and sits above the 3D: while it covers the
 * screen the story waits (experience/chapters/viewport.ts: the story gap) and picks up again
 * where it left off.
 */
export function CatalogueSection({ assetBase = "/" }: { assetBase?: string }) {
  const inLine = (l: string) => BUNDLES.filter((b) => b.line === l).length;
  const futuraTexture = (t: string) => BUNDLES.filter((b) => b.line === "FUTURA" && b.texture === t).length;
  const n = (k: number) => (k > 0 ? <span className="cat-chip-n">{k}</span> : null);
  return (
    <section
      id="catalogue"
      className="catalogue"
      data-catalogue
      data-story-gap
      data-first-shown={catalogue.firstShown}
      data-ground-section="paper"
      aria-labelledby="catalogue-title"
    >
      <div className="catalogue-inner">
        <div className="catalogue-head">
          <p className="catalogue-kicker">{catalogue.kicker}</p>
          <h2 id="catalogue-title" className="catalogue-title font-display">
            {catalogue.title}
          </h2>
          <p className="catalogue-intro">{catalogue.intro}</p>
        </div>
        <div className="catalogue-filters" role="group" aria-label="Range" data-catalogue-filters>
          <button type="button" className="cat-chip" data-line-filter="all" aria-pressed="true">
            All {n(BUNDLES.length)}
          </button>
          {LINES.map(({ line }) => (
            <button key={line} type="button" className="cat-chip" data-line-filter={line} aria-pressed="false">
              {line} {n(inLine(line))}
            </button>
          ))}
        </div>
        <div className="catalogue-filters catalogue-sub" role="group" aria-label="FUTURA textures" data-texture-filters hidden>
          <button type="button" className="cat-chip cat-chip-sub" data-filter="all" aria-pressed="true">
            All FUTURA
          </button>
          {TEXTURES.map((t) => (
            <button key={t} type="button" className="cat-chip cat-chip-sub" data-filter={t} aria-pressed="false">
              {t} {n(futuraTexture(t))}
            </button>
          ))}
        </div>
        {LINES.filter((l) => l.empty).map(({ line, empty }) => (
          <p key={line} className="catalogue-empty" data-empty-line={line} hidden>
            {empty}{" "}
            <a
              href={`https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(`Hello SLAY BRAIDS, what ${line.toLowerCase()} do you have?`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ask us on WhatsApp what&apos;s in stock<span className="sr-only"> (opens WhatsApp)</span>
            </a>
            .
          </p>
        ))}
        <p className="sr-only" aria-live="polite" data-catalogue-status />
        <ul className="catalogue-grid" data-catalogue-grid>
          {BUNDLES.map((b, i) => (
            <li key={b.code} className="cat-card" data-line={b.line} data-texture={b.texture ?? undefined} data-index={i}>
              <a href={bundleHref(b, assetBase)} className="cat-link">
                <span className="cat-media">
                  <BundlePicture bundle={b} base={assetBase} alt="" />
                  {b.video && (
                    <span className="cat-badge" aria-hidden="true">
                      Video
                    </span>
                  )}
                </span>
                <span className="cat-title font-display">{bundleTitle(b)}</span>
                <span className="cat-meta">
                  {bundleSubtitle(b)}
                </span>
                <span className="cat-foot">
                  <span className="cat-price">{priceLabel(b)}</span>
                  <span className="cat-code">{bundleCode(b)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="catalogue-more">
          <button type="button" className="btn-secondary cat-more" data-catalogue-more hidden>
            Show all {BUNDLES.length} colours
          </button>
        </div>
      </div>
    </section>
  );
}
