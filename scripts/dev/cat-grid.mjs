// Dev aid: the catalogue grid with every bundle shown (simple view, phone).
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = "grid.png"] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
await p.goto(base + "/?view=simple");
await p.locator("[data-catalogue-more]").click();
const sec = p.locator("#catalogue");
for (const img of await sec.locator("img").all()) await img.scrollIntoViewIfNeeded();
await p.waitForTimeout(1200);
await sec.screenshot({ path: out });
await b.close();
