// Dev aid: viewport-sized shots of each simple-view section (what a visitor sees per screen).
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = ".", theme = "light", vp = "desktop"] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({
  ...(vp === "mobile" ? { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } }),
  colorScheme: theme,
});
await p.goto(base + "/?view=simple");
await p.waitForTimeout(1200);
for (const sel of ["#top", "#ch2", "#ch3", "#ch4", "#ch5", "#ch6", "#ch7"]) {
  await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/vp-${theme}-${vp}-${sel.slice(1)}.png` });
}
await b.close();
