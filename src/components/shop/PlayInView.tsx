"use client";

import { useEffect } from "react";

/** Plays the page's looping films only while they are on screen, never with reduced motion. */
export function PlayInView() {
  useEffect(() => {
    const videos = [...document.querySelectorAll<HTMLVideoElement>("main video[data-loop-video]")].filter(
      (v) => !v.closest(".gallery"),
    );
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videos.forEach((v) => (v.controls = true));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            v.preload = "auto";
            void v.play().catch(() => undefined);
          } else v.pause();
        }
      },
      { threshold: 0.25 },
    );
    videos.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);
  return null;
}
