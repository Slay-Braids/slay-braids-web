import Link from "next/link";
import { bundleHref, bundleKind, bundleTitle, formatNaira, priceLabel, unitName, type Bundle } from "@/content/catalogue";
import { BundlePicture } from "../catalogue/BundleMedia";
import { AddToBag } from "./AddToBag";

/** A product in a grid: picture, name, range, price, add to bag. */
const SIZES = "(max-width: 760px) 46vw, (max-width: 1100px) 30vw, 22vw";

export function ProductCard({ bundle: b, eager = false }: { bundle: Bundle; eager?: boolean }) {
  const extra = b.photos.slice(1);
  return (
    <li className="card" data-line={b.line} data-texture={b.texture ?? undefined} data-code={b.code}>
      <Link href={bundleHref(b)} className={`card-link${extra.length + (b.videos[0] ? 1 : 0) > 0 ? " has-alt" : ""}`}>
        <span className="card-media">
          <BundlePicture bundle={b} alt="" eager={eager} sizes={SIZES} />
          {/* Hover (mouse): the bundle's other photos, then its video, wipe in one after another. */}
          {extra.map((k) => (
            <span className="card-layer" key={k} aria-hidden="true">
              <BundlePicture bundle={b} media={k} alt="" sizes={SIZES} />
            </span>
          ))}
          {b.videos[0] && (
            <video
              className="card-layer card-video"
              src={`/media/catalogue/${b.videos[0]}-720.mp4`}
              poster={`/media/catalogue/${b.videos[0]}-poster.webp`}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
            />
          )}
          {b.wholesale && (
            <span className="ws-tag" aria-hidden="true" data-ws-tag>
              <span className="ws-tag-label">Wholesale</span>
              <span className="ws-tag-price">{formatNaira(b.wholesale.price)}</span>
              <span className="ws-tag-min">
                from {b.wholesale.min} {unitName(b)}s
              </span>
            </span>
          )}
          {b.video && (
            <span className="card-badge" aria-hidden="true">
              Video
            </span>
          )}
        </span>
        <span className="card-title">{bundleTitle(b)}</span>
      </Link>
      <span className="card-meta">{bundleKind(b)}</span>
      <span className="card-price">
        {priceLabel(b)}
        {b.wholesale && (
          <span className="sr-only">
            . Wholesale: {formatNaira(b.wholesale.price)} per {unitName(b)} from {b.wholesale.min} {unitName(b)}s
          </span>
        )}
      </span>
      <AddToBag code={b.code} name={bundleTitle(b)} />
    </li>
  );
}
