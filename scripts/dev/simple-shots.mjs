// Dev aid: full-page screenshots of the simple view (phone and desktop, both themes).
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = ".", only] = process.argv;
const b = await chromium.launch();
for (const theme of only ? [only] : ["light", "dark"])
  for (const [name, opts] of [
    ["mobile", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
    ["desktop", { viewport: { width: 1440, height: 900 } }],
  ]) {
    const p = await b.newPage({ ...opts, colorScheme: theme });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(base + "/?view=simple");
    await p.waitForTimeout(1500);
    // Load every lazy image before the full-page shot.
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) {
      await p.evaluate((y) => scrollTo(0, y), y);
      await p.waitForTimeout(120);
    }
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/simple-${theme}-${name}.png`, fullPage: true });
    console.log(theme, name, "height", h, "errors", errs.length);
    await p.close();
  }
await b.close();
