// Dev aid: the Attachments range on the home page and an attachment page (desktop and phone).
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = "."] = process.argv;
const b = await chromium.launch();
for (const [name, opts] of [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["mobile", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }],
]) {
  const p = await b.newPage(opts);
  await p.goto(base + "/?view=simple");
  await p.locator('[data-line-filter="Attachments"]').click();
  const sec = p.locator("#catalogue");
  for (const img of await sec.locator(".cat-card:not([hidden]) img").all()) await img.scrollIntoViewIfNeeded();
  await p.waitForTimeout(1000);
  await sec.screenshot({ path: `${out}/at-${name}-grid.png` });
  await p.goto(base + "/hair/at-613");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/at-${name}-page.png` });
  await p.close();
}
await b.close();
