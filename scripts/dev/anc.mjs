// Dev aid: widths and display of an element's ancestors in the simple view (phone).
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
await p.goto("http://127.0.0.1:4173/?view=simple");
await p.waitForTimeout(1000);
console.log(await p.evaluate((q) => {
  const o = [];
  for (let e = document.querySelector(q); e && e !== document.body; e = e.parentElement) {
    const cs = getComputedStyle(e);
    o.push(`${e.tagName.toLowerCase()}.${[...e.classList].join(".")} w ${e.getBoundingClientRect().width | 0} disp ${cs.display} width ${cs.width} maxw ${cs.maxWidth} minw ${cs.minWidth}`);
  }
  return o.join("\n");
}, process.argv[2] ?? ".showcase"));
await b.close();
