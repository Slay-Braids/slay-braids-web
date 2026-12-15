import Link from "next/link";
import { bundleHref, bundleKind, bundleTitle, priceLabel, type Bundle } from "@/content/catalogue";
import { BundlePicture } from "../catalogue/BundleMedia";
import { AddToBag } from "./AddToBag";

/** A product in a grid: picture, name, range, price, add to bag. */
export function ProductCard({ bundle: b, eager = false }: { bundle: Bundle; eager?: boolean }) {
  return (
    <li className="card" data-line={b.line} data-texture={b.texture ?? undefined} data-code={b.code}>
      <Link href={bundleHref(b)} className="card-link">
        <span className="card-media">
          <BundlePicture bundle={b} alt="" eager={eager} sizes="(max-width: 760px) 46vw, (max-width: 1100px) 30vw, 22vw" />
          {b.videos[0] && (
            <video
              className="card-video"
              src={`/media/catalogue/${b.videos[0]}-720.mp4`}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
            />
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
      <span className="card-price">{priceLabel(b)}</span>
      <AddToBag code={b.code} name={bundleTitle(b)} />
    </li>
  );
}
