// Dev aid: the CSS rules matching an element in the simple view (phone), with their width/margin.
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
await p.goto("http://127.0.0.1:4173/?view=simple");
await p.waitForTimeout(1000);
console.log(await p.evaluate((q) => {
  const e = document.querySelector(q);
  const cs = getComputedStyle(e);
  const o = [`margin ${cs.marginLeft} ${cs.marginRight} pad ${cs.paddingLeft} box ${cs.boxSizing} pos ${cs.position} float ${cs.float}`];
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    const walk = (rs) => { for (const r of rs) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText && e.matches(r.selectorText)) { const t = r.style; if (t.width || t.marginLeft || t.margin || t.minWidth || t.maxWidth || t.inlineSize) o.push(r.selectorText + " { width:" + t.width + " margin:" + t.margin + " minw:" + t.minWidth + " }"); } } };
    walk(rules);
  }
  return o.join("\n");
}, process.argv[2] ?? ".showcase"));
await b.close();
