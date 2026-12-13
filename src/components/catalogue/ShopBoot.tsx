"use client";

import { useEffect } from "react";

/** Product pages: theme switch, video playback (only while on screen) and the gallery views. */
export function ShopBoot() {
  useEffect(() => {
    void import("@/experience/theme").then((m) => m.initTheme());
    const root = document.querySelector<HTMLElement>("[data-shop]");
    if (!root) return;
    void import("@/experience/media").then((m) => m.initMedia(root));
    const gallery = root.querySelector<HTMLElement>("[data-gallery]");
    if (!gallery) return;
    const buttons = [...gallery.querySelectorAll<HTMLButtonElement>("[data-show]")];
    const views = [...gallery.querySelectorAll<HTMLElement>("[data-view]")];
    for (const b of buttons)
      b.addEventListener("click", () => {
        for (const x of buttons) x.setAttribute("aria-pressed", String(x === b));
        for (const v of views) v.hidden = v.dataset.view !== b.dataset.show;
        // The media controller plays the video once it is shown (it checks what is on screen).
        dispatchEvent(new Event("scroll"));
      });
  }, []);
  return null;
}
