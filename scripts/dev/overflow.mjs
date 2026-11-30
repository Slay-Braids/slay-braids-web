// Dev aid: elements wider than the viewport in the simple view (horizontal overflow).
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
await p.goto((process.argv[2] ?? "http://127.0.0.1:4173") + "/?view=simple");
await p.waitForTimeout(1200);
console.log(await p.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const out = [`innerWidth ${innerWidth} clientWidth ${W} scrollWidth ${document.documentElement.scrollWidth}`];
  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect();
    if (r.right > W + 2 && !e.closest(".products") && getComputedStyle(e).position !== "fixed")
      out.push(`${e.tagName.toLowerCase()}.${[...e.classList].join(".")} right ${r.right | 0} w ${r.width | 0}`);
  }
  return out.slice(0, 25).join("\n");
}));
await b.close();
