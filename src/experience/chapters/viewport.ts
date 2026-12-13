/** Viewport-height helpers shared by the controller and the chapters (tiny, no deps). */
/** One CSS viewport height in px, as used by the chapter layout (set once per width). */
export function vhPx(): number {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh"));
  return Number.isFinite(v) && v > 0 ? v : innerHeight / 100;
}

/** Fix --vh to the current viewport; mobile URL-bar resizes keep it (no layout jumps). */
export function syncVh(force = false) {
  const root = document.documentElement;
  const w = String(innerWidth);
  if (!force && root.dataset.vhWidth === w) return;
  root.dataset.vhWidth = w;
  root.style.setProperty("--vh", `${innerHeight / 100}px`);
}

/**
 * The story gap (13 Dec 2026): the hair catalogue sits between the hero and Chapter 2. It is an
 * opaque section in normal flow, so everything after it is lower on the page by its height. The
 * 3D story does not move while the catalogue passes: from the moment the catalogue's top reaches
 * the top of the screen until its height has been scrolled, the story waits at that point, and
 * afterwards it runs on with page and story offset by exactly the catalogue's height (so the later
 * chapters and sections stay where the story expects them).
 *   page vh v  →  story vh:  v ≤ at: v  ·  at…at+len: at  ·  after: v − len
 * Story positions (landings, links, tests) map back with storyToPage.
 */
let gapAt = Number.POSITIVE_INFINITY;
let gapLen = 0;
export function measureStoryGap() {
  const el = document.querySelector<HTMLElement>("[data-story-gap]");
  if (!el || !el.offsetHeight) {
    gapAt = Number.POSITIVE_INFINITY;
    gapLen = 0;
    return;
  }
  const vh = vhPx();
  gapAt = (el.getBoundingClientRect().top + scrollY) / vh;
  gapLen = el.offsetHeight / vh;
}
export const storyGap = () => ({ at: gapAt, len: gapLen });
// Rounded to a millionth of a vh, so a story position reached through the page lands exactly
// (thresholds such as "Chapter 3 line at 60 %" compare with >=).
const exact = (x: number) => Math.round(x * 1e6) / 1e6;
export const pageToStory = (v: number) => (v <= gapAt ? v : exact(Math.max(gapAt, v - gapLen)));
export const storyToPage = (s: number) => (s < gapAt ? s : exact(s + gapLen));
/** The story position for the current scroll. */
export const storyNow = () => pageToStory(scrollY / vhPx());

let watching = false;
/** Keep the gap measured as the catalogue changes height (filters, "Show all", resizes). */
export function watchStoryGap(onChange?: () => void) {
  measureStoryGap();
  if (watching) return;
  watching = true;
  const update = () => {
    measureStoryGap();
    onChange?.();
  };
  addEventListener("resize", update);
  addEventListener("slay:layout", update);
  const el = document.querySelector<HTMLElement>("[data-story-gap]");
  if (el && "ResizeObserver" in window) new ResizeObserver(update).observe(el);
  // Review/test aid: scroll to a story position.
  (window as unknown as { __story?: object }).__story = { toPage: storyToPage, toStory: pageToStory, gap: storyGap };
}
