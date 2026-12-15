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

declare global {
  interface Window {
    __motion?: boolean;
  }
}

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
    window.__motion = true;
    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.classList.remove("motion");
      return;
    }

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
    const scan = () => {
      // Stagger siblings in a row (cards, collections) by their position.
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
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
    const added = new MutationObserver(scan);
    added.observe(document.body, { childList: true, subtree: true });

    // Product cards with a video: play it on hover (mouse only), after a short pause.
    let timer = 0;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const link = (e.target as Element).closest?.(".card-link");
      const v = link?.querySelector<HTMLVideoElement>("video.card-video");
      if (!v || link!.contains(e.relatedTarget as Node | null)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        v.preload = "auto";
        void v.play().then(() => link!.classList.add("is-playing")).catch(() => undefined);
      }, 160);
    };
    const out = (e: PointerEvent) => {
      const link = (e.target as Element).closest?.(".card-link");
      if (!link || link.contains(e.relatedTarget as Node | null)) return;
      window.clearTimeout(timer);
      const v = link.querySelector<HTMLVideoElement>("video.card-video");
      link.classList.remove("is-playing");
      if (v) {
        v.pause();
        v.currentTime = 0;
      }
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);

    return () => {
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

/**
 * Set before first paint: hide what will fade in, unless the visitor prefers reduced motion.
 * If the app never starts (script blocked), everything is shown again after 2.5 s.
 */
export const MOTION_BOOT = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var r=document.documentElement;r.classList.add('motion');setTimeout(function(){if(!window.__motion)r.classList.remove('motion')},2500)}catch(e){}})();`;
