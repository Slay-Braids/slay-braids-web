// Dev aid: a product page (phone and desktop, a theme), first screen and full page.
import { chromium } from "@playwright/test";
const [, , base = "http://127.0.0.1:4173", out = ".", theme = "light", code = "sb-05"] = process.argv;
const b = await chromium.launch();
for (const [name, opts] of [
  ["mobile", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }],
  ["desktop", { viewport: { width: 1440, height: 900 } }],
]) {
  const p = await b.newPage({ ...opts, colorScheme: theme });
  await p.goto(`${base}/hair/${code}`);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/pdp-${theme}-${name}.png` });
  await p.screenshot({ path: `${out}/pdp-${theme}-${name}-full.png`, fullPage: true });
  await p.close();
}
await b.close();
