import Link from "next/link";
import {
  BUNDLES,
  bundleCode,
  bundleHref,
  bundleSubtitle,
  bundleTitle,
  bundleWords,
  catalogue,
  orderText,
  priceLabel,
  wholesaleLabel,
  wholesaleOrderText,
  type Bundle,
} from "@/content/catalogue";
import { SITE_URL, contact, whatsappHref } from "@/content/site";
import { Logo } from "../Media";
import { ChatIcon, WhatsAppButton } from "../WhatsApp";
import { BundlePicture, BundleVideo } from "./BundleMedia";
import { ShopBoot } from "./ShopBoot";

const waOrder = (b: Bundle) => `https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(orderText(b))}`;

/**
 * One bundle's page: the full view (photo and video), about, details, price and how to order.
 * No cart or payment yet ("without the integration features"): the order button opens WhatsApp
 * with the bundle's code. When online checkout comes (Paystack), "Add to bag" replaces it here.
 */
export function ProductPage({ bundle }: { bundle: Bundle }) {
  const title = bundleTitle(bundle);
  const views = bundle.photos.length + bundle.videos.length;
  // More of the same line and texture, then of the same line.
  const sameLine = BUNDLES.filter((b) => b.line === bundle.line && b.code !== bundle.code);
  const related = [
    ...sameLine.filter((b) => b.texture === bundle.texture),
    ...sameLine.filter((b) => b.texture !== bundle.texture),
  ].slice(0, 4);
  const i = BUNDLES.indexOf(bundle);
  const prev = BUNDLES[(i - 1 + BUNDLES.length) % BUNDLES.length]!;
  const next = BUNDLES[(i + 1) % BUNDLES.length]!;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${title} (${bundleWords(bundle)})`,
    sku: bundleCode(bundle),
    image: bundle.photos.map((k) => `${SITE_URL}/media/catalogue/${k}-960.jpg`),
    brand: { "@type": "Brand", name: "SLAY BRAIDS" },
    ...(bundle.price != null
      ? {
          offers: [
            { "@type": "Offer", price: bundle.price, priceCurrency: "NGN", url: `${SITE_URL}/hair/${bundle.code}` },
            ...(bundle.wholesale
              ? [
                  {
                    "@type": "Offer",
                    price: bundle.wholesale.price,
                    priceCurrency: "NGN",
                    eligibleQuantity: { "@type": "QuantitativeValue", minValue: bundle.wholesale.min },
                    url: `${SITE_URL}/hair/${bundle.code}`,
                  },
                ]
              : []),
          ],
        }
      : {}),
  };
  return (
    <div className="shop" data-shop>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <a href="#pdp-title" className="skip-link">
        Skip to the product
      </a>
      <header className="shop-header">
        <Link href="/" className="shop-logo" aria-label="SLAY BRAIDS, home">
          <Logo base="/" width={104} alt="" />
        </Link>
        <nav className="shop-nav" aria-label="Shop">
          <Link href="/#catalogue">Catalogue</Link>
          <button
            type="button"
            className="theme-toggle"
            data-theme-toggle
            data-theme-icon
            aria-pressed="false"
            aria-label="Switch to dark mode"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 3.75a8.25 8.25 0 0 1 0 16.5Z" fill="currentColor" />
            </svg>
          </button>
          {bundle.videos.length > 0 && (
            <button type="button" className="motion-toggle" data-motion-toggle aria-pressed="false">
              <span data-motion-label>Pause video</span>
            </button>
          )}
        </nav>
      </header>

      <main className="shop-main">
        <nav className="shop-crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/#catalogue">Catalogue</Link>
            </li>
            <li>{bundle.line}</li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>

        <article className="pdp" aria-labelledby="pdp-title">
          <div className="pdp-gallery" data-gallery>
            <div className="pdp-stage">
              {bundle.photos.map((key, k) => (
                <div key={key} className="pdp-view" data-view={`photo-${key}`} hidden={k > 0}>
                  <BundlePicture bundle={bundle} media={key} sizes="(max-width: 900px) 100vw, 46vw" eager={k === 0} />
                </div>
              ))}
              {bundle.videos.map((key) => (
                <div key={key} className="pdp-view" data-view={`video-${key}`} hidden>
                  <BundleVideo bundle={bundle} media={key} />
                </div>
              ))}
            </div>
            {views > 1 && (
              <div className="pdp-thumbs" role="group" aria-label="Views">
                {bundle.photos.map((key, k) => (
                  <button key={key} type="button" className="pdp-thumb" data-show={`photo-${key}`} aria-pressed={k === 0}>
                    <BundlePicture bundle={bundle} media={key} sizes="72px" alt="" />
                    <span>{bundle.photos.length > 1 ? `Photo ${k + 1}` : "Photo"}</span>
                  </button>
                ))}
                {bundle.videos.map((key, k) => (
                  <button key={key} type="button" className="pdp-thumb" data-show={`video-${key}`} aria-pressed="false">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/media/catalogue/${key}-poster.webp`} alt="" width={72} height={128} loading="lazy" />
                    <span>{bundle.videos.length > 1 ? `Video ${k + 1}` : "Video"}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pdp-info">
            <p className="pdp-kicker">{bundle.line === "FUTURA" ? "FUTURA by SLAY BRAIDS" : `SLAY BRAIDS · ${bundle.line}`}{bundle.texture ? ` · ${bundle.texture}` : ""}</p>
            <h1 id="pdp-title" className="pdp-title font-display">
              {title}
            </h1>
            {!bundle.name && <p className="pdp-look">{bundle.look}</p>}
            <p className="pdp-price">
              {priceLabel(bundle)}
              {bundle.price == null && <span className="pdp-price-note">Ask us for today&apos;s price on WhatsApp.</span>}
              {bundle.wholesale && <span className="pdp-price-note">{wholesaleLabel(bundle)}.</span>}
            </p>
            <div className="pdp-actions">
              <a href={waOrder(bundle)} target="_blank" rel="noopener noreferrer" className="btn-primary btn-wa">
                <ChatIcon size={20} />
                Order on WhatsApp
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
              {bundle.wholesale ? (
                <a
                  href={`https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(wholesaleOrderText(bundle)!)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Order wholesale<span className="sr-only"> (opens WhatsApp)</span>
                </a>
              ) : (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  Ask a question<span className="sr-only"> (opens WhatsApp)</span>
                </a>
              )}
            </div>

            <section className="pdp-section" aria-labelledby="about-title">
              <h2 id="about-title">About</h2>
              <p>
                {bundle.name ?? bundle.look} ({bundleWords(bundle).split(", ").slice(1).join(", ")}) hair from
                SLAY BRAIDS, shown as one {bundle.unit ?? "bundle"} in the hand
                {bundle.video ? ", and in motion in the video" : ""}. Premium look, affordable price: {priceLabel(bundle)}.
                Message us for the lengths and packs available in this colour.
              </p>
            </section>

            <section className="pdp-section" aria-labelledby="details-title">
              <h2 id="details-title">Details</h2>
              <dl className="pdp-details">
                <div>
                  <dt>Code</dt>
                  <dd>{bundleCode(bundle)}</dd>
                </div>
                <div>
                  <dt>Colour</dt>
                  <dd>{bundle.name ?? bundle.look}</dd>
                </div>
                <div>
                  <dt>Range</dt>
                  <dd>{bundle.line === "FUTURA" ? "FUTURA by SLAY BRAIDS" : bundle.line}</dd>
                </div>
                {bundle.texture && (
                  <div>
                    <dt>Texture</dt>
                    <dd>{bundle.texture}</dd>
                  </div>
                )}
                <div>
                  <dt>Shown</dt>
                  <dd>One {bundle.unit ?? "bundle"}</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>{priceLabel(bundle)}</dd>
                </div>
                {bundle.wholesale && (
                  <div>
                    <dt>Wholesale</dt>
                    <dd>{wholesaleLabel(bundle)!.replace(/^Wholesale: /, "")}</dd>
                  </div>
                )}
                <div>
                  <dt>Length and packs</dt>
                  <dd>Ask us on WhatsApp</dd>
                </div>
              </dl>
            </section>

            <section className="pdp-section" aria-labelledby="order-title">
              <h2 id="order-title">How to order</h2>
              <ol className="pdp-steps">
                {catalogue.howToOrder.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
          </div>
        </article>

        <nav className="pdp-pager" aria-label="More colours">
          <Link href={bundleHref(prev)} rel="prev">
            <span aria-hidden="true">←</span> {bundleTitle(prev)}
          </Link>
          <Link href={bundleHref(next)} rel="next">
            {bundleTitle(next)} <span aria-hidden="true">→</span>
          </Link>
        </nav>

        {related.length > 0 && (
          <section className="pdp-related" aria-labelledby="related-title">
            <h2 id="related-title" className="font-display">
              More {bundle.line}
            </h2>
            <ul className="catalogue-grid">
              {related.map((b) => (
                <li key={b.code} className="cat-card">
                  <a href={bundleHref(b)} className="cat-link">
                    <span className="cat-media">
                      <BundlePicture bundle={b} alt="" />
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
          </section>
        )}
      </main>

      <footer className="site-footer shop-footer">
        <div className="footer-inner">
          <Link href="/" className="footer-logo" aria-label="SLAY BRAIDS, home">
            <Logo base="/" width={140} alt="" />
          </Link>
          <div className="footer-contact">
            <p>
              WhatsApp{" "}
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                {contact.whatsapp.display}
              </a>
            </p>
            <address>{contact.address}</address>
            <ul className="social-list" aria-label="SLAY BRAIDS on social media">
              {contact.social.map((x) => (
                <li key={x.href}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer">
                    <span className="social-net">{x.network}</span> {x.handle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="footer-legal">© SLAY BRAIDS · FUTURA is a SLAY BRAIDS product.</p>
        </div>
      </footer>
      <WhatsAppButton />
      <ShopBoot />
    </div>
  );
}
