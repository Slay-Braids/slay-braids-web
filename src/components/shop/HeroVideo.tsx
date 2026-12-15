"use client";

import { useEffect, useRef, useState } from "react";
import type { LoopClip } from "@/content/media";

/**
 * The home hero film. A still of it shows at once (the page's main image, small and quick); the
 * film itself starts loading only after the page has finished loading, so it never competes with
 * it on a slow connection, then fades in over the still. With reduced motion it stays a still.
 */
export function HeroVideo({ clip }: { clip: LoopClip }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let t = 0;
    const start = () => {
      if (reduce.matches) return;
      t = window.setTimeout(() => {
        v.preload = "auto";
        void v.play().catch(() => undefined);
      }, 200);
    };
    const onChange = () => (reduce.matches ? v.pause() : start());
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    reduce.addEventListener("change", onChange);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", start);
      reduce.removeEventListener("change", onChange);
    };
  }, []);
  const m = `/media/${clip.base}`;
  return (
    <>
      <picture className="hero-poster">
        <source media="(max-width: 760px)" type="image/avif" srcSet={`${m}-poster-540.avif 540w, ${m}-poster-1080.avif 1080w`} sizes="100vw" />
        <source media="(max-width: 760px)" type="image/webp" srcSet={`${m}-poster-540.webp 540w, ${m}-poster-1080.webp 1080w`} sizes="100vw" />
        <source type="image/avif" srcSet={`${m}-poster-540.avif 540w, ${m}-poster-1080.avif 1080w`} sizes="50vw" />
        <source type="image/webp" srcSet={`${m}-poster-540.webp 540w, ${m}-poster-1080.webp 1080w`} sizes="50vw" />
        <img src={`${m}-poster-1080.jpg`} alt="" width={1080} height={1920} fetchPriority="high" decoding="async" />
      </picture>
      <video
        ref={ref}
        className="hero-video"
        muted
        loop
        playsInline
        preload="none"
        aria-label={clip.alt}
        width={1080}
        height={1920}
        data-hero-video
        data-playing={playing || undefined}
        onPlaying={() => setPlaying(true)}
      >
        <source src={`${m}-720.mp4`} type="video/mp4" media="(max-width: 900px)" />
        <source src={`${m}-1080.mp4`} type="video/mp4" />
      </video>
    </>
  );
}
