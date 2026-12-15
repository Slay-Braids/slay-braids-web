"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { bundleTitle, type Bundle } from "@/content/catalogue";
import { BundlePicture, BundleVideo } from "../catalogue/BundleMedia";

/**
 * The product gallery: every photo and video of the bundle, one at a time, with arrows,
 * a counter and thumbnails. A video plays (muted, looping) only while it is shown, and never by
 * itself when the visitor prefers reduced motion (it then shows its controls).
 */
export function Gallery({ bundle }: { bundle: Bundle }) {
  const views = useMemo(
    () => [
      ...bundle.photos.map((key) => ({ kind: "photo" as const, key })),
      ...bundle.videos.map((key) => ({ kind: "video" as const, key })),
    ],
    [bundle.photos, bundle.videos],
  );
  const [i, setI] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.current?.querySelectorAll<HTMLVideoElement>("video").forEach((v, k) => {
      const shown = views[i]?.kind === "video" && bundle.videos.indexOf(views[i]!.key) === k;
      if (reduce) {
        v.controls = true;
        if (!shown) v.pause();
        return;
      }
      if (shown) {
        v.preload = "auto";
        void v.play().catch(() => undefined);
      } else v.pause();
    });
  }, [i, views, bundle.videos]);
  const go = (d: number) => setI((n) => (n + d + views.length) % views.length);
  const label = (k: number) => {
    const v = views[k]!;
    const n = (v.kind === "photo" ? bundle.photos : bundle.videos).indexOf(v.key) + 1;
    const many = (v.kind === "photo" ? bundle.photos : bundle.videos).length > 1;
    return `${v.kind === "photo" ? "Photo" : "Video"}${many ? ` ${n}` : ""}`;
  };
  return (
    <div className="gallery" aria-roledescription="gallery" aria-label={`${bundleTitle(bundle)}: photos and videos`}>
      <div className="gallery-stage" ref={stage}>
        {views.map((v, k) => (
          <div key={`${v.kind}-${v.key}`} className="gallery-view" data-view={`${v.kind}-${v.key}`} hidden={k !== i}>
            {v.kind === "photo" ? (
              <BundlePicture bundle={bundle} media={v.key} eager={k === 0} sizes="(max-width: 900px) 100vw, 50vw" />
            ) : (
              <BundleVideo bundle={bundle} media={v.key} />
            )}
          </div>
        ))}
        {views.length > 1 && (
          <div className="gallery-nav">
            <button type="button" className="icon-btn" aria-label="Previous view" onClick={() => go(-1)}>
              ‹
            </button>
            <span className="gallery-count" aria-live="polite">
              {i + 1} / {views.length}
            </span>
            <button type="button" className="icon-btn" aria-label="Next view" onClick={() => go(1)}>
              ›
            </button>
          </div>
        )}
      </div>
      {views.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Views">
          {views.map((v, k) => (
            <button
              key={`${v.kind}-${v.key}`}
              type="button"
              className="gallery-thumb"
              aria-pressed={k === i}
              data-show={`${v.kind}-${v.key}`}
              onClick={() => setI(k)}
            >
              {v.kind === "photo" ? (
                <BundlePicture bundle={bundle} media={v.key} sizes="72px" alt="" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/media/catalogue/${v.key}-poster.webp`} alt="" width={72} height={128} loading="lazy" />
              )}
              <span>{label(k)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
