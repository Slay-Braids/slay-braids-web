// Dev aid: The Craft in the simple view (desktop, phone) and the immersive view (desktop).
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = "."] = process.argv;
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [name, opts] of [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["mobile", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }],
]) {
  const p = await b.newPage(opts);
  await p.goto(base + "/?view=simple");
  const sec = p.locator("#ch2");
  for (const img of await sec.locator("img").all()) await img.scrollIntoViewIfNeeded();
  await p.waitForTimeout(1200);
  await sec.screenshot({ path: `${out}/craft-simple-${name}.png` });
  await p.close();
}
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(base + "/?tier=A&nodowngrade=1");
await p.waitForFunction(() => window.__slay?.live === true, null, { timeout: 120000 });
await p.evaluate(() => scrollTo(0, window.__story.toPage(160) * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh"))));
await p.waitForTimeout(3000);
await p.screenshot({ path: `${out}/craft-live-desktop.png` });
await b.close();
