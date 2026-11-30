/**
 * The simple view (tier C, reduced motion, the visitor's choice, or a step down from the 3D).
 * No three.js.
 *
 * v5 (30 Nov 2026): the simple view is its own editorial layout (styles: "SIMPLE VIEW" in
 * globals.css), not the immersive chapters frozen in place. It uses no 3D stills and no page
 * edge: photography, type and colour bands. This module makes every line visible, clears
 * live-mode inline styles, colours the header by the section under it, keeps the chapter
 * index in step and runs the looks carousel counter.
 */
import type { Orientation } from "../cascade/geometry";
import { CHAPTERS } from "../../content/chapters";
import { CHAPTER_TONE, TONE, groundOf } from "./story";
import { currentTheme, onThemeChange } from "../theme";

export function initStaticSpreads(root: HTMLElement, _orientation: Orientation) {
  root
    .querySelectorAll<HTMLElement>("[data-ch2-line]")
    .forEach((l) => (l.dataset.state = "active"));
  root.querySelector<HTMLElement>("[data-ch3-line]")?.setAttribute("data-state", "active");
  // Live-mode inline styles (after a B→still downgrade) must not survive into the spreads.
  for (const sel of [
    "[data-hero]",
    "[data-ch3-content]",
    "[data-ch3-portrait]",
    "[data-ch4-frame]",
    "[data-ch4-printed]",
    "[data-ch4-title]",
    "[data-ch4-kicker]",
    "[data-ch4-line]",
    "[data-ch5-frame]",
    "[data-ch6-intro]",
    "[data-ch6-spread]",
    "[data-ch7-frame]",
    "[data-ch7-content]",
  ]) {
    const el = root.querySelector<HTMLElement>(sel);
    if (el) el.removeAttribute("style");
  }
  root.querySelectorAll<HTMLElement>("[data-product]").forEach((p) => (p.dataset.active = "true"));
  // The looks carousel scrolls sideways: keyboard users can focus it and use the arrow keys.
  root.querySelector<HTMLElement>(".products")?.setAttribute("tabindex", "0");

  // Header and index take the colour of what lies under them (as in the live chapters).
  const parts = [".logo-slot", ".header-actions", "[data-chapter-index]"]
    .map((q) => root.querySelector<HTMLElement>(q))
    .filter((e): e is HTMLElement => !!e);
  const groundSections = [...root.querySelectorAll<HTMLElement>("[data-ground-section]")];
  // Each chapter's world in the simple view (matches the live story), in the current theme.
  const chapterSections = Object.keys(CHAPTER_TONE).map((id) => document.getElementById(id));
  const groundAt = (_x: number, y: number): string => {
    for (const sec of groundSections) {
      const b = sec.getBoundingClientRect();
      if (y >= b.top && y <= b.bottom) return groundOf(sec.dataset.groundSection);
    }
    for (const sec of chapterSections) {
      if (!sec) continue;
      const b = sec.getBoundingClientRect();
      if (y >= b.top && y <= b.bottom) return TONE[currentTheme()][CHAPTER_TONE[sec.id]!];
    }
    return TONE[currentTheme()].paper;
  };
  const grounds = () => {
    for (const el of parts) {
      const r = el.getBoundingClientRect();
      el.dataset.ground = groundAt(r.left + r.width / 2, r.top + r.height / 2);
    }
  };
  addEventListener("scroll", grounds, { passive: true });
  onThemeChange(grounds);
  grounds();

  // Chapter index follows the section in view.
  const ticks = [...root.querySelectorAll<HTMLElement>("[data-chapter-tick]")];
  const sections = CHAPTERS.map((c) => document.getElementById(c.id));
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = sections.indexOf(e.target as HTMLElement);
        ticks.forEach((tk, n) =>
          n === i ? tk.setAttribute("aria-current", "true") : tk.removeAttribute("aria-current"),
        );
      }
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  sections.forEach((s) => s && io.observe(s));
}
