// Dev aid (research, 15 Dec 2026): screenshots of the reference store's home, a collection and a
// product page, desktop and phone. For layout study only; nothing from it is reused.
import { chromium } from "@playwright/test";
const out = process.argv[2] ?? ".";
const b = await chromium.launch();
for (const [name, opts] of [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["mobile", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
]) {
  const ctx = await b.newContext({ ...opts, userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36" });
  const p = await ctx.newPage();
  for (const [k, url] of [
    ["home", "https://shopmilang.com/"],
    ["collection", "https://shopmilang.com/collections/all"],
    ["product", "https://shopmilang.com/products/honey-blonde-solange"],
  ]) {
    try {
      await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForTimeout(3500);
      const h = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 700) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(150); }
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
      await p.screenshot({ path: `${out}/${k}-${name}.png`, fullPage: true });
      console.log(k, name, h);
    } catch (e) { console.log(k, name, "failed", e.message.slice(0, 80)); }
  }
  await ctx.close();
}
await b.close();
