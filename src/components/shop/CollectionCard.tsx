import Link from "next/link";
import { BUNDLES, findBundle, type Collection } from "@/content/catalogue";
import { BundlePicture } from "../catalogue/BundleMedia";

/** A collection card: its picture (or a cream-on-burgundy panel while it is empty) and name. */
export function CollectionCard({ c }: { c: Collection }) {
  const n = BUNDLES.filter((b) => b.line === c.line).length;
  const cover = c.cover ? findBundle(c.cover) : undefined;
  return (
    <li className="coll-card">
      <Link href={`/collections/${c.slug}`} className="coll-link">
        <span className="coll-media">
          {cover ? (
            <BundlePicture bundle={cover} alt="" sizes="(max-width: 760px) 46vw, 24vw" />
          ) : (
            <span className="coll-soon" aria-hidden="true">
              <span>{c.title}</span>
              <small>Coming soon</small>
            </span>
          )}
        </span>
        <span className="coll-name">
          {c.title} <span aria-hidden="true">→</span>
        </span>
        <span className="coll-count">{n ? `${n} ${n === 1 ? "product" : "products"}` : "Coming soon"}</span>
      </Link>
    </li>
  );
}
