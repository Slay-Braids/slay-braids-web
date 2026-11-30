// Dev aid: probe simple-view elements (computed style, box) on a phone or desktop.
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", vp = "mobile", out] = process.argv;
const b = await chromium.launch();
const p = await b.newPage(vp === "mobile" ? { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
await p.goto(base + "/?view=simple");
await p.waitForTimeout(1200);
console.log(await p.evaluate(() =>
  [".showcase-controls", "[data-prev]", "[data-next]", ".showcase-counter", ".header-actions", ".simple-hero-inset", ".simple-hero-main"].map((q) => {
    const e = document.querySelector(q);
    if (!e) return q + " none";
    const cs = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return `${q}: disp ${cs.display} vis ${cs.visibility} op ${cs.opacity} box ${r.x|0},${r.y|0} ${r.width|0}x${r.height|0}`;
  }).join("\n")));
if (out) {
  await p.locator(".showcase").scrollIntoViewIfNeeded();
  await p.waitForTimeout(800);
  await p.screenshot({ path: out });
}
await b.close();
