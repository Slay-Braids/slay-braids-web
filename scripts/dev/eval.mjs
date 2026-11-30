// Dev aid: evaluate an expression in the simple view on a phone and print the result.
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
await p.goto("http://127.0.0.1:4173/?view=simple");
await p.waitForTimeout(1000);
console.log(await p.evaluate(process.argv[2]));
await b.close();
