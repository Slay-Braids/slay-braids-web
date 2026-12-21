import Link from "next/link";
import { ATTACHMENT_PRICING, ATTACHMENT_PROMO, COLLECTIONS, FUTURA_WHOLESALE, findBundle, formatNaira } from "@/content/catalogue";
import { contact } from "@/content/site";
import { heroPhoto, studioPhotos } from "@/content/media";
import { StillPicture } from "@/components/Media";
import { JsonLd } from "@/components/JsonLd";
import { storeLd } from "@/content/seo";
import { CollectionCard } from "@/components/shop/CollectionCard";
import { ProductCard } from "@/components/shop/ProductCard";

const HERO = `/media/photo-${heroPhoto.key}`;

/** Featured on the home page (FUTURA and attachments; the rest is one click away). */
const FEATURED = ["sb-02", "sb-06", "sb-15", "sb-14", "sb-05", "sb-26", "at-613", "at-27"];

export default function Home() {
  const featured = FEATURED.map(findBundle).filter((b) => b != null);
  return (
    <>
      <JsonLd data={storeLd} />
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-media">
          <picture className="hero-poster">
            <source type="image/avif" srcSet={`${HERO}-480.avif 480w, ${HERO}-960.avif 960w`} sizes="(max-width: 760px) 100vw, 50vw" />
            <source type="image/webp" srcSet={`${HERO}-480.webp 480w, ${HERO}-960.webp 960w`} sizes="(max-width: 760px) 100vw, 50vw" />
            <img
              src={`${HERO}-960.jpg`}
              srcSet={`${HERO}-480.jpg 480w, ${HERO}-960.jpg 960w`}
              sizes="(max-width: 760px) 100vw, 50vw"
              alt={heroPhoto.alt}
              width={heroPhoto.width}
              height={heroPhoto.height}
              fetchPriority="high"
              data-hero-image
            />
          </picture>
        </div>
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title" aria-label="SLAY BRAIDS">
            <span className="hero-word" aria-hidden="true">
              <span>SLAY</span>
            </span>{" "}
            <span className="hero-word" aria-hidden="true">
              <span>BRAIDS</span>
            </span>
          </h1>
          <div className="hero-ctas">
            <Link href="/shop" className="btn btn-cream">
              Shop now
            </Link>
            <Link href="/collections/attachments" className="btn btn-ghost">
              Wholesale attachments
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="collections-title">
        <h2 id="collections-title" className="section-title">
          Shop by collection
        </h2>
        <ul className="coll-grid">
          {COLLECTIONS.map((c) => (
            <CollectionCard key={c.slug} c={c} />
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="featured-title">
        <h2 id="featured-title" className="section-title">
          Shop our collection
        </h2>
        <ul className="grid">
          {featured.map((b) => (
            <ProductCard key={b!.code} bundle={b!} />
          ))}
        </ul>
        <p className="center">
          <Link href="/shop" className="btn btn-solid">
            View all
          </Link>
        </p>
      </section>

      <section className="strip-section" aria-labelledby="studio-title">
        <div className="strip-head">
          <h2 id="studio-title" className="section-title">
            From the studio
          </h2>
          <Link href="/about" className="text-link">
            About SLAY BRAIDS <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="strip">
          <ul className="strip-track">
            {[...studioPhotos, ...studioPhotos].map((p, k) => (
              <li key={`${p.key}-${k}`} aria-hidden={k >= studioPhotos.length || undefined}>
                <StillPicture
                  still={{ base: `photo-${p.key}`, source: "Drive", alt: k >= studioPhotos.length ? "" : p.alt, width: p.width, height: p.height }}
                  base="/"
                  sizes="(max-width: 760px) 56vw, 22vw"
                  widths={[480, 960]}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="wholesale-title">
        <div className="band-inner">
          <p className="band-kicker">Wholesale</p>
          <h2 id="wholesale-title" className="band-title">
            Buying for your salon?
          </h2>
          <p>Buy in bulk and pay less. Add the hair to your bag: the wholesale price applies on its own once you reach the minimum.</p>
          <ul className="ws-tiles">
            <li>
              <span className="ws-tile-name">FUTURA</span>
              <span className="ws-tile-price">{formatNaira(FUTURA_WHOLESALE.price)}</span>
              <span className="ws-tile-meta">per bundle, from {FUTURA_WHOLESALE.min} bundles</span>
              <span className="ws-tile-was">Retail ₦15,500</span>
              <Link href="/collections/futura" className="btn btn-cream">
                Shop FUTURA
              </Link>
            </li>
            <li className={ATTACHMENT_PROMO ? "is-promo" : undefined} data-promo-tile={ATTACHMENT_PROMO ? "" : undefined}>
              <span className="ws-tile-name">{ATTACHMENT_PROMO ? `Attachments · ${ATTACHMENT_PROMO.label}` : "Attachments"}</span>
              <span className="ws-tile-price">₦4,900</span>
              <span className="ws-tile-meta">
                {ATTACHMENT_PROMO ? "per pack, any quantity" : `per pack, from ${ATTACHMENT_PRICING.wholesale.min} packs`}
              </span>
              <span className="ws-tile-was">{ATTACHMENT_PROMO ? "Usually" : "Retail"} ₦5,200</span>
              <Link href="/collections/attachments" className="btn btn-cream">
                Shop attachments
              </Link>
            </li>
          </ul>
          <p className="ws-more">
            <Link href="/wholesale" className="btn btn-ghost">
              Full price list: wholesalers &amp; distributors
            </Link>
          </p>
        </div>
      </section>

      <section className="section follow" aria-labelledby="follow-title">
        <h2 id="follow-title" className="section-title">
          Join the SLAY BRAIDS family
        </h2>
        <p className="follow-text">New colours, restocks and looks, first on our pages.</p>
        <ul className="follow-links">
          {contact.social.map((x) => (
            <li key={x.href}>
              <a href={x.href} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                {x.network} {x.handle}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
