import Link from "next/link";
import { COLLECTIONS, findBundle } from "@/content/catalogue";
import { contact } from "@/content/site";
import { heroClip } from "@/content/media";
import { HeroVideo } from "@/components/shop/HeroVideo";
import { CollectionCard } from "@/components/shop/CollectionCard";
import { ProductCard } from "@/components/shop/ProductCard";

/** Featured on the home page (FUTURA and attachments; the rest is one click away). */
const FEATURED = ["sb-02", "sb-06", "sb-15", "sb-14", "sb-05", "sb-26", "at-613", "at-27"];

export default function Home() {
  const featured = FEATURED.map(findBundle).filter((b) => b != null);
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-media">
          <HeroVideo clip={heroClip} />
        </div>
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            SLAY BRAIDS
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

      <section className="band" aria-labelledby="wholesale-title">
        <div className="band-inner">
          <h2 id="wholesale-title" className="band-title">
            Buying for your salon?
          </h2>
          <p>Attachments are ₦4,700 per pack from 25 packs. Add them to your bag and the wholesale price applies on its own.</p>
          <Link href="/collections/attachments" className="btn btn-cream">
            Shop attachments
          </Link>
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
