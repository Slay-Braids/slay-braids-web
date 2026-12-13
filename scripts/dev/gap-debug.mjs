// Dev aid: story position vs page position around the catalogue (desktop, live).
import { chromium } from "@playwright/test";
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("http://127.0.0.1:4173/?tier=A&nodowngrade=1&windt=3&nodamp=1");
await p.waitForFunction(() => window.__slay?.live === true, null, { timeout: 120000 });
for (const v of [200, 400]) {
  await p.evaluate((v) => scrollTo(0, window.__story.toPage(v) * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh"))), v);
  await p.waitForTimeout(3000);
  console.log(v, JSON.stringify(await p.evaluate(() => ({
    gap: window.__story.gap(),
    scrollY, vh: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh")),
    pageVh: scrollY / parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh")),
    story: window.__chapters.currentScene.scrollValue,
    line: document.querySelector("[data-ch3-line]").dataset.state,
    maxScroll: document.documentElement.scrollHeight - innerHeight,
    lenis: !!window.__lenis,
  }))));
}
await b.close();
