"use client";

import { useEffect, useRef } from "react";
import type { LoopClip } from "@/content/media";

/** The home hero film: muted, looping, plays on arrival; a still poster for reduced motion. */
export function HeroVideo({ clip }: { clip: LoopClip }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (reduce.matches) v.pause();
      else void v.play().catch(() => undefined);
    };
    apply();
    reduce.addEventListener("change", apply);
    return () => reduce.removeEventListener("change", apply);
  }, []);
  const m = `/media/${clip.base}`;
  return (
    <video
      ref={ref}
      className="hero-video"
      muted
      loop
      playsInline
      preload="auto"
      poster={`${m}-poster-1080.webp`}
      aria-label={clip.alt}
      width={1080}
      height={1920}
      data-hero-video
    >
      <source src={`${m}-720.mp4`} type="video/mp4" media="(max-width: 900px)" />
      <source src={`${m}-1080.mp4`} type="video/mp4" />
    </video>
  );
}
