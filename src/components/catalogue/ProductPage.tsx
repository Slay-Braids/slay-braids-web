import Link from "next/link";
import {
  BUNDLES,
  bundleCode,
  bundleKind,
  bundleTitle,
  collectionOf,
  priceLabel,
  unitName,
  wholesaleLabel,
  type Bundle,
} from "@/content/catalogue";
import { SITE_URL } from "@/content/site";
import { crumbsLd, productDescription } from "@/content/seo";
import { JsonLd } from "../JsonLd";
import { BuyBox } from "../shop/BuyBox";
import { Gallery } from "../shop/Gallery";
import { ProductCard } from "../shop/ProductCard";
import { ShareButton } from "../shop/ShareButton";
import { WasPrice } from "../shop/WasPrice";

/**
 * A bundle's page (Shopify-style): gallery, name, price, quantity, Add to bag, Buy it now,
 * details, share and "You may also like". No payment yet: Buy it now and the bag's checkout send
 * the order on WhatsApp; Paystack replaces that step later.
 */
export function ProductPage({ bundle }: { bundle: Bundle }) {
  const title = bundleTitle(bundle);
  const coll = collectionOf(bundle);
  const sameLine = BUNDLES.filter((b) => b.line === bundle.line && b.code !== bundle.code);
  const related = [...sameLine.filter((b) => b.texture === bundle.texture), ...sameLine.filter((b) => b.texture !== bundle.texture)].slice(0, 4);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${title} (${bundleKind(bundle)})`,
    description: productDescription(bundle),
    url: `${SITE_URL}/hair/${bundle.code}`,
    sku: bundleCode(bundle),
    category: bundle.line === "Attachments" ? "Braiding hair attachments" : `${bundle.line} hair`,
    ...(bundle.name ? { color: bundle.name } : {}),
    image: bundle.photos.map((k) => `${SITE_URL}/media/catalogue/${k}-960.jpg`),
    brand: { "@type": "Brand", name: "SLAY BRAIDS" },
    ...(bundle.price != null
      ? {
          offers: [
            {
              "@type": "Offer",
              price: bundle.price,
              priceCurrency: "NGN",
              itemCondition: "https://schema.org/NewCondition",
              seller: { "@id": `${SITE_URL}/#store` },
              url: `${SITE_URL}/hair/${bundle.code}`,
            },
            ...(bundle.wholesale
              ? [
                  {
                    "@type": "Offer",
                    price: bundle.wholesale.price,
                    priceCurrency: "NGN",
                    eligibleQuantity: { "@type": "QuantitativeValue", minValue: bundle.wholesale.min },
                    itemCondition: "https://schema.org/NewCondition",
                    seller: { "@id": `${SITE_URL}/#store` },
                    url: `${SITE_URL}/hair/${bundle.code}`,
                  },
                ]
              : []),
          ],
        }
      : {}),
  };
  return (
    <div className="page">
      <JsonLd data={ld} />
      <JsonLd
        data={crumbsLd([
          { name: "Home", path: "/" },
          ...(coll ? [{ name: coll.title, path: `/collections/${coll.slug}` }] : []),
          { name: title, path: `/hair/${bundle.code}` },
        ])}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href={`/collections/${coll.slug}`}>{coll.title}</Link>
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <article className="pdp" aria-labelledby="pdp-title">
        <Gallery bundle={bundle} />
        <div className="pdp-info">
          <p className="pdp-vendor">{bundle.line === "FUTURA" ? "FUTURA by SLAY BRAIDS" : `SLAY BRAIDS · ${bundle.line}`}</p>
          <h1 id="pdp-title" className="pdp-title">
            {title}
          </h1>
          <p className="pdp-price" data-price>
            {priceLabel(bundle)}
            {bundle.promo && <WasPrice was={bundle.promo.was} />}
            {bundle.promo && <span className="promo-pill">{bundle.promo.label}</span>}
          </p>
          <p className="pdp-desc">{productDescription(bundle)}</p>
          <BuyBox bundle={bundle} />
          <section className="pdp-section" aria-labelledby="details-title">
            <h2 id="details-title">Hair details</h2>
            <dl className="pdp-details">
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
                <dt>Sold as</dt>
                <dd>One {unitName(bundle)}</dd>
              </div>
              {bundle.wholesale && (
                <div>
                  <dt>Wholesale</dt>
                  <dd>{wholesaleLabel(bundle)!.replace(/^Wholesale: /, "")}</dd>
                </div>
              )}
              <div>
                <dt>Code</dt>
                <dd>{bundleCode(bundle)}</dd>
              </div>
            </dl>
            <p className="pdp-ask">Lengths and packs available in this colour: ask us on WhatsApp.</p>
          </section>
          <ShareButton title={`${title} · SLAY BRAIDS`} />
        </div>
      </article>
      {related.length > 0 && (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title" className="section-title">
            You may also like
          </h2>
          <ul className="grid">
            {related.map((b) => (
              <ProductCard key={b.code} bundle={b} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
