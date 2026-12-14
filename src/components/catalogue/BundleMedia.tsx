import { bundleTitle, type Bundle } from "@/content/catalogue";

/** A bundle's picture (its photo, or a frame of its video): 480/960 px wide, 9:16. */
export function BundlePicture({
  bundle,
  base = "/",
  sizes = "(max-width: 760px) 46vw, 22vw",
  eager = false,
  alt,
  className,
  media,
}: {
  bundle: Bundle;
  /** Which picture set (default: the bundle's cover). */
  media?: string;
  base?: string;
  sizes?: string;
  eager?: boolean;
  alt?: string;
  className?: string;
}) {
  const m = `${base}media/catalogue/${media ?? bundle.photos[0]}`;
  const set = (ext: string) => `${m}-480.${ext} 480w, ${m}-960.${ext} 960w`;
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`${m}-960.jpg`}
        srcSet={set("jpg")}
        sizes={sizes}
        alt={
          alt ??
          (bundle.name
            ? `${bundle.name}, ${bundle.texture.toLowerCase()} hair: one bundle held in the hand.`
            : `${bundleTitle(bundle)}: ${bundle.look.toLowerCase()} ${bundle.texture.toLowerCase()} hair, one bundle held in the hand.`)
        }
        width={960}
        height={1707}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}

/** The bundle video: an 8 s muted loop, played by the media controller only while on screen. */
export function BundleVideo({
  bundle,
  media,
  base = "/",
  className,
}: {
  bundle: Bundle;
  media?: string;
  base?: string;
  className?: string;
}) {
  const m = `${base}media/catalogue/${media ?? bundle.videos[0]}`;
  return (
    <video
      className={`loop-video${className ? ` ${className}` : ""}`}
      data-loop-video
      muted
      loop
      playsInline
      preload="none"
      poster={`${m}-poster.webp`}
      aria-label={`${bundleTitle(bundle)} in motion: the bundle turned in the hand.`}
      width={720}
      height={1280}
    >
      <source src={`${m}-720.mp4`} type="video/mp4" />
    </video>
  );
}
