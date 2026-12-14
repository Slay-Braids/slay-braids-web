// Dev aid: the catalogue ranges (FUTURA with its texture row; an empty range), desktop and phone.
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = "."] = process.argv;
const b = await chromium.launch();
for (const [name, opts] of [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["mobile", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }],
]) {
  const p = await b.newPage(opts);
  await p.goto(base + "/?view=simple");
  await p.waitForTimeout(800);
  await p.locator('[data-line-filter="FUTURA"]').click();
  await p.locator('[data-filter="Straight"]').click();
  await p.locator("#catalogue").evaluate((e) => e.scrollIntoView());
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/ranges-${name}-futura.png` });
  await p.locator('[data-line-filter="Attachments"]').click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/ranges-${name}-empty.png` });
  await p.close();
}
await b.close();
