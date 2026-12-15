import { expect, test } from "@playwright/test";
import { BUNDLES, bundleTitle, priceLabel } from "../../src/content/catalogue";

/**
 * The hair catalogue (13 Dec 2026): section 2 of the home page, a page per bundle, ordering on
 * WhatsApp (no cart or payment yet), no invented names or prices. In the immersive view the 3D
 * story waits while the catalogue passes and picks up where it stopped.
 */

test("the catalogue is section 2, straight after the hero, with every bundle", async ({ page }) => {
  await page.goto("/?tier=C");
  const ids = await page.locator("main > section").evaluateAll((s) => s.map((x) => x.id));
  expect(ids.slice(0, 3)).toEqual(["top", "catalogue", "ch2"]);
  const cards = page.locator("#catalogue .cat-card");
  await expect(cards).toHaveCount(BUNDLES.length);
  // The first eight show; "Show all" reveals the rest.
  await expect(page.locator("#catalogue .cat-card:not([hidden])")).toHaveCount(8);
  await page.locator("[data-catalogue-more]").click();
  await expect(page.locator("#catalogue .cat-card:not([hidden])")).toHaveCount(BUNDLES.length);
  await expect(page.locator("[data-catalogue-more]")).toBeHidden();
  // Ranges first (owner, 14 Dec 2026): All, FUTURA, Attachments, Kinky, French curls.
  const ranges = await page.locator("[data-line-filter]").allTextContents();
  expect(ranges.map((t) => t.replace(/\d+/g, "").trim())).toEqual(["All", "FUTURA", "Attachments", "Kinky", "French curls"]);
  // The texture row appears only for FUTURA, and filters within it.
  await expect(page.locator("[data-texture-filters]")).toBeHidden();
  await page.locator('[data-line-filter="FUTURA"]').click();
  await expect(page.locator("[data-texture-filters]")).toBeVisible();
  await expect(page.locator("#catalogue .cat-card:not([hidden])")).toHaveCount(BUNDLES.filter((b) => b.line === "FUTURA").length);
  await page.locator('[data-filter="Body wave"]').click();
  const bw = BUNDLES.filter((b) => b.line === "FUTURA" && b.texture === "Body wave").length;
  await expect(page.locator("#catalogue .cat-card:not([hidden])")).toHaveCount(bw);
  await expect(page.locator('[data-filter="Body wave"]')).toHaveAttribute("aria-pressed", "true");
  // A range with nothing photographed yet says so and points to WhatsApp; no texture row.
  await page.locator('[data-line-filter="Kinky"]').click();
  await expect(page.locator("[data-texture-filters]")).toBeHidden();
  await expect(page.locator("#catalogue .cat-card:not([hidden])")).toHaveCount(0);
  await expect(page.locator('[data-empty-line="Kinky"]')).toBeVisible();
  await expect(page.locator('[data-empty-line="Kinky"] a')).toHaveAttribute("href", /^https:\/\/wa\.me\/2349036857758/);
  // Attachments (owner, 15 Dec 2026): by colour only, ₦5,200 per pack.
  await page.locator('[data-line-filter="Attachments"]').click();
  await expect(page.locator("[data-texture-filters]")).toBeHidden();
  const at = BUNDLES.filter((b) => b.line === "Attachments").length;
  expect(at).toBe(12); // 99_AT and Color99_AT are one pack (owner, 15 Dec 2026)
  await expect(page.locator("#catalogue .cat-card:not([hidden])")).toHaveCount(at);
  await expect(page.locator('[data-empty-line="Attachments"]')).toBeHidden();
  for (const p of await page.locator("#catalogue .cat-card:not([hidden]) .cat-price").allTextContents())
    expect(p).toBe("₦5,200 per pack");
  await page.locator('[data-line-filter="all"]').click();
  await expect(page.locator('[data-empty-line="Kinky"]')).toBeHidden();
  // Prices are the owner's: FUTURA ₦15,500 (13 Dec 2026), attachments ₦5,200 per pack (15 Dec 2026).
  for (const p of await page.locator('#catalogue .cat-card[data-line="FUTURA"] .cat-price').allTextContents())
    expect(p).toBe("₦15,500");
  // Official names (owner, 14 Dec 2026); a bundle without one is "Colour NN".
  await expect(page.locator("#catalogue .cat-title").first()).toHaveText("Copper Brown");
  await expect(page.locator('#catalogue a[href$="/hair/sb-11"] .cat-title')).toHaveText("Colour 11");
});

test("every bundle has its page: picture, price, WhatsApp order with its code", async ({ page }) => {
  // Named, one with several photos and videos (Champagne Glow), the split-off video bundle (Ashy),
  // and one still unnamed.
  for (const code of ["sb-01", "sb-02", "sb-15", "sb-29", "sb-11", "at-613", "at-33"]) {
    const b = BUNDLES.find((x) => x.code === code)!;
    const r = await page.goto(`/hair/${b.code}`);
    expect(r?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(bundleTitle(b));
    await expect(page.locator(".pdp-price")).toContainText(priceLabel(b));
    const img = page.locator(".pdp-stage img").first();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    const order = page.getByRole("link", { name: /Order on WhatsApp/ });
    const href = decodeURIComponent((await order.getAttribute("href")) ?? "");
    expect(href).toMatch(/^https:\/\/wa\.me\/2349036857758\?text=/);
    expect(href).toContain(b.code.toUpperCase());
    expect(href).toContain(priceLabel(b));
    // Attachments: wholesale ₦4,700 per pack from 25 packs, with its own WhatsApp order.
    if (b.wholesale) {
      await expect(page.locator(".pdp-price")).toContainText("Wholesale: ₦4,700 per pack, from 25 packs");
      const ws = decodeURIComponent((await page.getByRole("link", { name: /Order wholesale/ }).getAttribute("href")) ?? "");
      expect(ws).toContain("25 packs or more at ₦4,700 per pack");
      expect(ws).toContain(b.code.toUpperCase());
    }
    // No cart, no payment form yet.
    await expect(page.locator("form, input")).toHaveCount(0);
    // Every picture and video of the bundle is in its gallery.
    await expect(page.locator(".pdp-view")).toHaveCount(b.photos.length + b.videos.length);
    if (b.video) {
      await page.getByRole("button", { name: /Video/ }).first().click();
      await expect(page.locator(".pdp-stage video").first()).toBeVisible();
    }
  }
});

test("a home catalogue card opens its bundle page", async ({ page }) => {
  await page.goto("/?tier=C");
  await page.locator("#catalogue .cat-card a").nth(1).click();
  await expect(page).toHaveURL(/\/hair\/sb-02$/);
  await expect(page.locator("h1")).toHaveText("Honey Bliss");
});

test("live: the 3D story waits while the catalogue passes, then Chapter 2 picks up", async ({ page }) => {
  test.slow(!!process.env.CI, "SwiftShader on a 2-core CI runner");
  await page.goto("/?tier=A&nodowngrade=1&nodamp=1");
  await page.waitForFunction(() => window.__slay?.live === true, null, { timeout: 120_000 });
  const gap = await page.evaluate(() => (window as unknown as { __story: { gap(): { at: number; len: number } } }).__story.gap());
  expect(gap.at).toBeCloseTo(100, 0);
  expect(gap.len).toBeGreaterThan(50);
  const story = () =>
    page.evaluate(() => (window as unknown as { __chapters: { currentScene: { scrollValue: number } } }).__chapters.currentScene.scrollValue);
  // Inside the catalogue: the story holds at its start, and rendering pauses while it covers the screen.
  await page.evaluate(() => document.querySelector("#catalogue")!.scrollIntoView());
  await expect.poll(story, { timeout: 20_000 }).toBeCloseTo(100, 0);
  if (gap.len >= 100) await expect(page.locator("#experience")).toHaveAttribute("data-render-paused", "true", { timeout: 20_000 });
  // After it: the story runs on from 100 vh, and Chapter 2 shows.
  await page.evaluate(() => {
    const s = (window as unknown as { __story: { toPage(v: number): number } }).__story;
    scrollTo(0, s.toPage(160) * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vh")));
  });
  await expect.poll(story, { timeout: 20_000 }).toBeCloseTo(160, 0);
  await expect(page.locator("[data-ch2-frame]")).toHaveAttribute("data-visible", "true");
  await expect(page.locator("#experience")).toHaveAttribute("data-render-paused", "false");
});
