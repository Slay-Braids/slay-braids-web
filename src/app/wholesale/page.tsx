import type { Metadata } from "next";
import Link from "next/link";
import { ATTACHMENT_PRICING, ATTACHMENT_PROMO, PRICE_NGN, formatNaira } from "@/content/catalogue";
import { FUTURA_MIN, PRICE_LISTS, TRADE_PRICES, WHOLESALE_MIN } from "@/content/trade";
import { contact } from "@/content/site";
import { crumbsLd } from "@/content/seo";
import { JsonLd } from "@/components/JsonLd";
import { ChatIcon } from "@/components/WhatsApp";

export const metadata: Metadata = {
  title: "Wholesale and distributor prices",
  description: `Official SLAY BRAIDS trade prices for salons, shops and distributors: FUTURA ${formatNaira(TRADE_PRICES[0]!.wholesale)} per bundle, attachments ${formatNaira(TRADE_PRICES[1]!.wholesale)} per pack, kinky and French curls. Wholesale from ${FUTURA_MIN} FUTURA bundles or ${WHOLESALE_MIN} pieces. Order on WhatsApp.`,
  alternates: { canonical: "/wholesale" },
};

const wa = (text: string) => `https://wa.me/${contact.whatsapp.wa}?text=${encodeURIComponent(text)}`;
const IN_SHOP = new Set(["FUTURA", "Attachments"]);
const minText = (min: number, unit?: string) => `${min} ${unit ? `${unit}s` : "pcs"}`;

/** Trade prices (official SLAY LTD price lists): wholesalers and distributors. */
export default function Wholesale() {
  return (
    <div className="page">
      <JsonLd
        data={crumbsLd([
          { name: "Home", path: "/" },
          { name: "Wholesale and distributors", path: "/wholesale" },
        ])}
      />
      <h1 className="page-title">Wholesale &amp; distributors</h1>
      <p className="page-lead">
        Official SLAY LTD price lists for salons, shops and resellers. Prices are per piece: one FUTURA bundle, one pack of
        attachments.
      </p>

      <ul className="trade-tiers">
        <li className="trade-tier" data-tier="wholesale">
          <p className="band-kicker">Wholesalers</p>
          <h2>Buy in bulk, pay less</h2>
          <p>
            Minimum order: <strong>{FUTURA_MIN} bundles</strong> of FUTURA; <strong>{WHOLESALE_MIN} pieces</strong> of
            attachments, kinky or French curls. Add them to your bag and the wholesale price applies on its own, or send us
            your order on WhatsApp.
          </p>
          <div className="trade-actions">
            <a
              className="btn btn-solid"
              href={wa("Hello SLAY BRAIDS, I'd like to place a wholesale order.")}
              target="_blank"
              rel="noopener noreferrer"
              data-trade-order
            >
              <ChatIcon size={18} /> Order wholesale<span className="sr-only"> on WhatsApp (opens WhatsApp)</span>
            </a>
            <a className="trade-pdf" href={PRICE_LISTS.wholesalers} download>
              Wholesalers price list (PDF)
            </a>
          </div>
        </li>
        <li className="trade-tier" data-tier="distributor">
          <p className="band-kicker">Distributors</p>
          <h2>Become a SLAY distributor</h2>
          <p>Distributor prices are for official SLAY distributors. Message us on WhatsApp to become one.</p>
          <div className="trade-actions">
            <a
              className="btn btn-solid"
              href={wa("Hello SLAY BRAIDS, I'd like to become a SLAY distributor.")}
              target="_blank"
              rel="noopener noreferrer"
              data-trade-distributor
            >
              <ChatIcon size={18} /> Become a distributor<span className="sr-only"> on WhatsApp (opens WhatsApp)</span>
            </a>
            <a className="trade-pdf" href={PRICE_LISTS.distributors} download>
              Distributors price list (PDF)
            </a>
          </div>
        </li>
      </ul>

      <section className="trade-prices" aria-labelledby="trade-title">
        <h2 id="trade-title" className="section-title">
          Price list
        </h2>
        <div className="trade-table-wrap">
          <table className="trade-table" data-trade-table>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Wholesalers</th>
                <th scope="col" className="trade-min">
                  Minimum
                </th>
                <th scope="col">Distributors</th>
              </tr>
            </thead>
            <tbody>
              {TRADE_PRICES.map((r) => (
                <tr key={r.product}>
                  <th scope="row">
                    <Link href={r.href}>{r.product}</Link>
                    {!IN_SHOP.has(r.product) && <span className="trade-soon">Coming to the shop soon</span>}
                  </th>
                  <td>
                    {formatNaira(r.wholesale)}
                    <span className="trade-min-inline">from {minText(r.min, r.unit)}</span>
                  </td>
                  <td className="trade-min" data-min={r.min}>
                    {minText(r.min, r.unit)}
                  </td>
                  <td>{formatNaira(r.distributor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="trade-note">
          Shop prices for single pieces: FUTURA {formatNaira(PRICE_NGN)} per bundle; attachments{" "}
          {ATTACHMENT_PROMO
            ? `${formatNaira(ATTACHMENT_PROMO.price)} per pack in our ${ATTACHMENT_PROMO.label} (usually ${formatNaira(ATTACHMENT_PRICING.price)})`
            : `${formatNaira(ATTACHMENT_PRICING.price)} per pack`}
          .
        </p>
      </section>
    </div>
  );
}
