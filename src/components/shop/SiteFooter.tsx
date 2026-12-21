import Link from "next/link";
import { COLLECTIONS } from "@/content/catalogue";
import { contact, whatsappHref } from "@/content/site";

/** The footer: shop links, contact, socials. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-col footer-brand">
          <picture>
            <source type="image/webp" srcSet="/media/brand/logo-card-96.webp 1x, /media/brand/logo-card-192.webp 2x" />
            <img src="/media/brand/logo-card-96.png" alt="SLAY BRAIDS" width={133} height={96} loading="lazy" />
          </picture>
        </div>
        <nav className="footer-col" aria-label="Shop">
          <h2>Shop</h2>
          <ul>
            <li>
              <Link href="/shop">Shop all</Link>
            </li>
            {COLLECTIONS.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`}>{c.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="footer-col" aria-label="SLAY BRAIDS">
          <h2>SLAY BRAIDS</h2>
          <ul>
            <li>
              <Link href="/wholesale">Wholesale &amp; distributors</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/contact">Contact</Link>
            </li>
            <li>
              <Link href="/bag">Your bag</Link>
            </li>
          </ul>
        </nav>
        <div className="footer-col">
          <h2>Visit or message us</h2>
          <address>{contact.address}</address>
          <p>
            WhatsApp{" "}
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              {contact.whatsapp.display}
            </a>
          </p>
          <ul className="footer-social" aria-label="SLAY BRAIDS on social media">
            {contact.social.map((x) => (
              <li key={x.href}>
                <a href={x.href} target="_blank" rel="noopener noreferrer">
                  {x.network} {x.handle}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="footer-legal">© SLAY BRAIDS · FUTURA is a SLAY BRAIDS product.</p>
    </footer>
  );
}
