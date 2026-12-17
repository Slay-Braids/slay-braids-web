import type { Metadata } from "next";
import { ATTACHMENT_PROMO, attachmentPriceText } from "@/content/catalogue";
import { contact, whatsappHref } from "@/content/site";
import { ChatIcon } from "@/components/WhatsApp";

export const metadata: Metadata = {
  title: "Contact",
  description: "Order or ask SLAY BRAIDS on WhatsApp, visit us, or follow us on Instagram and TikTok.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <div className="page page-narrow">
      <h1 className="page-title">Contact SLAY BRAIDS</h1>
      <p className="page-lead">Questions about a colour, an order or wholesale? Message us: we answer on WhatsApp.</p>
      <p>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
          <ChatIcon size={20} /> Chat on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
      </p>
      <dl className="contact-list">
        <div>
          <dt>WhatsApp</dt>
          <dd>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              {contact.whatsapp.display}
            </a>
          </dd>
        </div>
        <div>
          <dt>Visit us</dt>
          <dd>
            <address>{contact.address}</address>
          </dd>
        </div>
        <div>
          <dt>Ordering</dt>
          <dd>{contact.ordering}</dd>
        </div>
        <div>
          <dt>Wholesale</dt>
          <dd>
            <ul className="plain">
              <li>FUTURA: ₦13,500 per bundle from 12 bundles (retail ₦15,500).</li>
              <li>
                {ATTACHMENT_PROMO
                  ? `Attachments: ${attachmentPriceText()}.`
                  : "Attachments: ₦4,900 per pack from 25 packs (retail ₦5,200)."}
              </li>
            </ul>
          </dd>
        </div>
        <div>
          <dt>Follow us</dt>
          <dd>
            <ul className="plain">
              {contact.social.map((x) => (
                <li key={x.href}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.network} {x.handle}
                  </a>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </div>
  );
}
