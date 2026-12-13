// Dev aid: the catalogue section (immersive and simple) and a product page, phone and desktop.
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = ".", theme = "light"] = process.argv;
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [name, opts] of [
  ["mobile", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }],
  ["desktop", { viewport: { width: 1440, height: 900 } }],
]) {
  const p = await b.newPage({ ...opts, colorScheme: theme });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));
  await p.goto(base + "/?tier=A&nodowngrade=1");
  await p.waitForFunction(() => window.__slay?.live === true, null, { timeout: 120000 });
  await p.evaluate(() => document.querySelector("#catalogue").scrollIntoView());
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/cat-${theme}-${name}-live.png` });
  console.log(name, "gap", JSON.stringify(await p.evaluate(() => window.__story?.gap())), "paused", await p.evaluate(() => document.querySelector("#experience").dataset.renderPaused));
  await p.evaluate(() => scrollBy(0, innerHeight * 0.8));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/cat-${theme}-${name}-live2.png` });
  // Past the catalogue: Chapter 2 picks up.
  await p.evaluate(() => scrollTo(0, window.__story.toPage(160) * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh"))));
  await p.waitForTimeout(2600);
  await p.screenshot({ path: `${out}/cat-${theme}-${name}-ch2.png` });
  await p.goto(base + "/hair/sb-05");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/cat-${theme}-${name}-product.png` });
  await p.screenshot({ path: `${out}/cat-${theme}-${name}-product-full.png`, fullPage: true });
  console.log(name, "errors", errs.length, errs.slice(0, 3).join(" | "));
  await p.close();
}
await b.close();
