import { BUNDLES, TEXTURES, bundleCode, bundleHref, bundleSubtitle, bundleTitle, catalogue, priceLabel } from "@/content/catalogue";
import { BundlePicture } from "./BundleMedia";

/**
 * Section 2 of the home page, straight after the hero: the hair catalogue. Every bundle links to
 * its own page (/hair/<code>) with the full view, about, details, price and the order button.
 * Filters by texture and "Show all" work once JavaScript runs (interactions.ts: initCatalogue);
 * without it, every bundle is listed.
 *
 * In the immersive view this section is opaque and sits above the 3D: while it covers the
 * screen the story waits (experience/chapters/viewport.ts: the story gap) and picks up again
 * where it left off.
 */
export function CatalogueSection({ assetBase = "/" }: { assetBase?: string }) {
  const count = (t: string) => BUNDLES.filter((b) => b.texture === t).length;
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
        <div className="catalogue-filters" role="group" aria-label="Filter by texture" data-catalogue-filters>
          <button type="button" className="cat-chip" data-filter="all" aria-pressed="true">
            All <span className="cat-chip-n">{BUNDLES.length}</span>
          </button>
          {TEXTURES.map((t) => (
            <button key={t} type="button" className="cat-chip" data-filter={t} aria-pressed="false">
              {t} <span className="cat-chip-n">{count(t)}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite" data-catalogue-status />
        <ul className="catalogue-grid" data-catalogue-grid>
          {BUNDLES.map((b, i) => (
            <li key={b.code} className="cat-card" data-texture={b.texture} data-index={i}>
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
