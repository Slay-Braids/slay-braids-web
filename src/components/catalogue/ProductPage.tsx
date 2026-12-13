import Link from "next/link";
import {
  BUNDLES,
  bundleCode,
  bundleHref,
  bundleTitle,
  catalogue,
  orderText,
  priceLabel,
  type Bundle,
} from "@/content/catalogue";
import { contact, whatsappHref } from "@/content/site";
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
  const related = BUNDLES.filter((b) => b.texture === bundle.texture && b.code !== bundle.code).slice(0, 4);
  const i = BUNDLES.indexOf(bundle);
  const prev = BUNDLES[(i - 1 + BUNDLES.length) % BUNDLES.length]!;
  const next = BUNDLES[(i + 1) % BUNDLES.length]!;
  return (
    <div className="shop" data-shop>
      <a href="#product-title" className="skip-link">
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
          {bundle.video && (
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
            <li aria-current="page">{title}</li>
          </ol>
        </nav>

        <article className="product" aria-labelledby="product-title">
          <div className="product-gallery" data-gallery>
            <div className="product-stage">
              <div className="product-view" data-view="photo">
                <BundlePicture bundle={bundle} sizes="(max-width: 900px) 100vw, 46vw" eager />
              </div>
              {bundle.video && (
                <div className="product-view" data-view="video" hidden>
                  <BundleVideo bundle={bundle} />
                </div>
              )}
            </div>
            {bundle.video && (
              <div className="product-thumbs" role="group" aria-label="Views">
                <button type="button" className="product-thumb" data-show="photo" aria-pressed="true">
                  <BundlePicture bundle={bundle} sizes="72px" alt="" />
                  <span>Photo</span>
                </button>
                <button type="button" className="product-thumb" data-show="video" aria-pressed="false">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/catalogue/${bundle.code}-poster.webp`} alt="" width={72} height={128} loading="lazy" />
                  <span>Video</span>
                </button>
              </div>
            )}
          </div>

          <div className="product-info">
            <p className="product-kicker">SLAY BRAIDS · {bundle.texture}</p>
            <h1 id="product-title" className="product-title font-display">
              {title}
            </h1>
            <p className="product-look">{bundle.look}</p>
            <p className="product-price">
              {priceLabel(bundle)}
              {bundle.price == null && <span className="product-price-note">Ask us for today&apos;s price on WhatsApp.</span>}
            </p>
            <div className="product-actions">
              <a href={waOrder(bundle)} target="_blank" rel="noopener noreferrer" className="btn-primary btn-wa">
                <ChatIcon size={20} />
                Order on WhatsApp
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Ask a question<span className="sr-only"> (opens WhatsApp)</span>
              </a>
            </div>

            <section className="product-section" aria-labelledby="about-title">
              <h2 id="about-title">About</h2>
              <p>
                {bundle.look} {bundle.texture.toLowerCase()} hair from SLAY BRAIDS, shown as one bundle in the hand
                {bundle.video ? ", and in motion in the video" : ""}. Premium look, affordable price. Message us for the
                lengths and packs available in this colour.
              </p>
            </section>

            <section className="product-section" aria-labelledby="details-title">
              <h2 id="details-title">Details</h2>
              <dl className="product-details">
                <div>
                  <dt>Code</dt>
                  <dd>{bundleCode(bundle)}</dd>
                </div>
                <div>
                  <dt>Colour</dt>
                  <dd>{bundle.look}</dd>
                </div>
                <div>
                  <dt>Texture</dt>
                  <dd>{bundle.texture}</dd>
                </div>
                <div>
                  <dt>Shown</dt>
                  <dd>One bundle</dd>
                </div>
                <div>
                  <dt>Length, packs and price</dt>
                  <dd>Ask us on WhatsApp</dd>
                </div>
              </dl>
            </section>

            <section className="product-section" aria-labelledby="order-title">
              <h2 id="order-title">How to order</h2>
              <ol className="product-steps">
                {catalogue.howToOrder.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
          </div>
        </article>

        <nav className="product-pager" aria-label="More colours">
          <Link href={bundleHref(prev)} rel="prev">
            <span aria-hidden="true">←</span> {bundleTitle(prev)}
          </Link>
          <Link href={bundleHref(next)} rel="next">
            {bundleTitle(next)} <span aria-hidden="true">→</span>
          </Link>
        </nav>

        {related.length > 0 && (
          <section className="product-related" aria-labelledby="related-title">
            <h2 id="related-title" className="font-display">
              More {bundle.texture.toLowerCase()}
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
                      {b.look} · {b.texture}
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
