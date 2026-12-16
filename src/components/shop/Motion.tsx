"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** What fades up into view as you scroll (CSS in globals.css, "Motion"). */
const REVEAL = [
  ".section-title",
  ".coll-card",
  ".grid > .card",
  ".band-inner",
  ".follow-text",
  ".follow-links li",
  ".strip",
  ".page-title",
  ".page-lead",
  ".crumbs",
  ".browser",
  ".pdp-info",
  ".gallery",
  ".about-block",
  ".steps > li",
  ".studio-grid > li",
  ".contact-list > div",
  ".footer-col",
].join(",");

/**
 * The site's motion: smooth (inertial) wheel scrolling on desktop, sections and products that
 * fade up as they come into view, a header that tucks away while you scroll down and comes back
 * when you scroll up, and product cards that play their video on hover. All of it is off when
 * the visitor prefers reduced motion; phones keep their own native scrolling.
 */
export function Motion() {
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const io = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Smooth scrolling (wheel and trackpad; touch stays native).
    const l = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 1, anchors: true });
    lenis.current = l;

    // Pause it while a drawer, the search or the bag is open.
    const dialogs = new MutationObserver(() => {
      if (document.querySelector("dialog[open]")) l.stop();
      else l.start();
    });
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });

    // Header: tucks away scrolling down, returns scrolling up.
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      root.dataset.scrolled = y > 8 ? "true" : "false";
      if (Math.abs(y - last) > 6) {
        root.dataset.scrollDir = y > last && y > 320 ? "down" : "up";
        last = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Reveals.
    const seen = new WeakSet<Element>();
    io.current = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.current?.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    // Nothing is hidden until this runs: what is already on screen stays as it is (the page
    // fades in as a whole), and only what is further down waits to fade up into view.
    const scan = () => {
      const fold = window.innerHeight * 0.95;
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el.getBoundingClientRect().top < fold) {
          el.classList.add("is-in");
          return;
        }
        // Stagger siblings in a row (cards, collections) by their position.
        const parent = el.parentElement;
        if (parent && /grid|follow-links|steps|studio-grid|contact-list|footer-inner/.test(parent.className)) {
          const cols = getComputedStyle(parent).gridTemplateColumns.split(" ").length || 1;
          const i = Array.prototype.indexOf.call(parent.children, el) % Math.max(cols, 1);
          (el as HTMLElement).style.setProperty("--d", `${i * 80}ms`);
        }
        io.current?.observe(el);
      });
    };
    scan();
    root.classList.add("motion");
    const added = new MutationObserver(scan);
    added.observe(document.body, { childList: true, subtree: true });

    // Product cards with more photos or a video (mouse only): on hover they wipe in one after
    // another, as a circle that opens from the pointer; the video plays and stays. Leaving the
    // card closes them back towards the pointer.
    let timer = 0;
    let active: HTMLElement | null = null;
    const at = (link: HTMLElement, e: PointerEvent) => {
      const r = link.querySelector(".card-media")!.getBoundingClientRect();
      link.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
      link.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    const show = (link: HTMLElement, i: number) => {
      const layers = [...link.querySelectorAll<HTMLElement>(".card-layer")];
      if (active !== link || !layers.length) return;
      if (i >= layers.length) {
        // Photos only: close them all and start again from the cover.
        layers.forEach((l) => l.classList.remove("is-on"));
        timer = window.setTimeout(() => show(link, 0), 1200);
        return;
      }
      const layer = layers[i]!;
      if (layer instanceof HTMLVideoElement) {
        // The video is the last layer: it appears once it is actually playing (never as a still
        // frame that looks like the cover), then stays and plays.
        const on = () => {
          if (active === link) layer.classList.add("is-on");
        };
        layer.preload = "auto";
        if (!layer.paused && layer.readyState >= 3) on();
        else layer.addEventListener("playing", on, { once: true });
        void layer.play().catch(() => undefined);
        return;
      }
      layer.classList.add("is-on");
      timer = window.setTimeout(() => show(link, i + 1), 1500);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const link = (e.target as Element).closest?.<HTMLElement>(".card-link.has-alt");
      if (!link || link.contains(e.relatedTarget as Node | null)) return;
      window.clearTimeout(timer);
      active = link;
      at(link, e);
      timer = window.setTimeout(() => show(link, 0), 90);
    };
    const out = (e: PointerEvent) => {
      const link = (e.target as Element).closest?.<HTMLElement>(".card-link.has-alt");
      if (!link || link.contains(e.relatedTarget as Node | null)) return;
      window.clearTimeout(timer);
      if (active === link) active = null;
      at(link, e);
      link.querySelectorAll<HTMLElement>(".card-layer").forEach((l) => {
        l.classList.remove("is-on");
        if (l instanceof HTMLVideoElement) window.setTimeout(() => l.pause(), 700);
      });
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);

    return () => {
      root.classList.remove("motion");
      l.destroy();
      lenis.current = null;
      dialogs.disconnect();
      added.disconnect();
      io.current?.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
    };
  }, []);

  // A new page starts at the top.
  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    document.documentElement.dataset.scrollDir = "up";
  }, [pathname]);

  return null;
}
