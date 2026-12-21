import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { promoRunning } from "../../src/content/catalogue";
import { TRADE_PRICES } from "../../src/content/trade";

/** The Christmas promo on attachments runs until 6 January 2027 (Lagos); the build follows the date. */
const PROMO = promoRunning(Number(process.env.BUILD_TIME) || Date.now());

const PAGES = ["/", "/shop", "/collections/futura", "/collections/attachments", "/collections/kinky", "/hair/sb-02", "/hair/at-613", "/about", "/contact", "/bag", "/wholesale"];
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 900;

test.describe("shop structure", () => {
  test("home: bar, header, hero, collections, featured grid, footer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".announce")).toContainText("+234 903 685 7758");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("SLAY BRAIDS");
    await expect(page.locator(".coll-grid > li")).toHaveCount(4);
    await expect(page.locator(".coll-card").filter({ hasText: "Kinky" })).toContainText("Coming soon");
    await expect(page.locator(".grid > .card")).toHaveCount(8);
    await expect(page.locator(".site-footer")).toContainText("11 Udeco Medical Road");
    await expect(page.locator("canvas")).toHaveCount(0);
    // The hero is the studio portrait in long black braids, loaded first.
    const hero = page.locator("[data-hero-image]");
    await expect(hero).toHaveAttribute("alt", /black braids/);
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect.poll(() => hero.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  });

  test("navigation: collections menu (desktop) or drawer (phone)", async ({ page }) => {
    await page.goto("/");
    if (isPhone(page)) {
      await page.getByRole("button", { name: "Menu" }).click();
      await page.locator(".drawer-left").getByRole("link", { name: "Attachments" }).click();
    } else {
      await page.locator(".main-nav").getByRole("button", { name: /Collections/ }).click();
      await expect(page.locator("#nav-collections")).toBeVisible();
      await page.locator("#nav-collections").getByRole("link", { name: "Attachments" }).click();
    }
    await expect(page).toHaveURL(/\/collections\/attachments$/);
    await expect(page.locator(".grid > .card")).toHaveCount(12);
    await expect(page.locator("[data-count]")).toHaveText("12 products");
  });

  test("shop all: filter by range and texture, sort by name", async ({ page }) => {
    await page.goto("/shop");
    const cards = page.locator(".grid > .card");
    const total = await cards.count();
    expect(total).toBe(35);
    await page.getByRole("button", { name: /Filter and sort/ }).click();
    await page.locator('[data-range="FUTURA"]').click();
    await expect(cards).toHaveCount(23);
    await page.locator('[data-texture-filter="Body wave"]').click();
    for (const t of await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-texture")))) expect(t).toBe("Body wave");
    await page.locator('[data-range="Kinky"]').click();
    await expect(cards).toHaveCount(0);
    await expect(page.locator("[data-empty]")).toContainText("coming to the shop soon");
    await page.locator('[data-range="all"]').click();
    await page.locator("[data-sort]").selectOption("name");
    const names = await page.locator(".card-title").allTextContents();
    expect(names).toEqual([...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())));
  });

  test("search finds a colour and opens its page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByRole("searchbox").fill("silver");
    const results = page.locator(".search-results a");
    await expect(results.first()).toBeVisible();
    await results.first().click();
    await expect(page.locator("#pdp-title")).toHaveText("Silver Mist");
  });
});

test.describe("product page and bag", () => {
  test("gallery steps through photo and video", async ({ page }) => {
    await page.goto("/hair/sb-02");
    await expect(page.locator("#pdp-title")).toHaveText("Honey Bliss");
    await expect(page.locator("[data-price]")).toHaveText("₦15,500");
    await expect(page.locator('[data-view^="photo-"]').first()).toBeVisible();
    await page.locator('[data-show^="video-"]').first().click();
    await expect(page.locator('[data-view^="video-"] video').first()).toBeVisible();
  });

  test("quantity, attachment pricing (Christmas promo until 6 Jan), bag total and WhatsApp checkout", async ({ page }) => {
    await page.goto("/hair/at-613");
    if (PROMO) {
      await expect(page.locator("[data-price]")).toContainText("₦4,900 per pack");
      await expect(page.locator("[data-price] del")).toContainText("₦5,200");
      await expect(page.locator("[data-promo]")).toContainText("₦4,900 per pack at any quantity (usually ₦5,200)");
      await expect(page.locator("[data-wholesale]")).toHaveCount(0);
    } else {
      await expect(page.locator("[data-price]")).toContainText("₦5,200 per pack");
      await expect(page.locator("[data-promo]")).toHaveCount(0);
      await expect(page.locator("[data-wholesale]")).toContainText("₦4,900");
    }
    // Attachment wholesale from 25 packs; in the promo every pack is ₦4,900 anyway.
    const qty = page.locator(".buybox .qty-input");
    await qty.fill("24");
    await expect(page.locator("[data-buy-total]")).toContainText(PROMO ? "₦117,600" : "₦124,800");
    await page.locator(".buybox").getByRole("button", { name: "One more" }).click();
    await expect(page.locator("[data-buy-total]")).toContainText("₦122,500");
    await expect(page.locator("[data-buy-total]")).toContainText(PROMO ? "Christmas promo" : "Wholesale");
    const buyNow = decodeURIComponent((await page.locator("[data-buy-now]").getAttribute("href"))!);
    expect(buyNow).toContain("https://wa.me/2349036857758?text=");
    expect(buyNow).toContain(`× 25 = ₦122,500, ${PROMO ? "Christmas promo" : "wholesale"}`);

    await page.locator(".buybox [data-add]").click();
    const drawer = page.locator(".drawer-right");
    await expect(drawer).toBeVisible();
    await expect(drawer.locator("[data-bag-total]")).toHaveText("₦122,500");
    await drawer.getByRole("button", { name: "One fewer" }).click();
    await expect(drawer.locator("[data-bag-total]")).toHaveText(PROMO ? "₦117,600" : "₦124,800");
    await drawer.getByRole("button", { name: "Close bag" }).click();
    await expect(page.locator("[data-bag-count]")).toHaveText("24");

    // The bag is kept between pages.
    await page.goto("/hair/sb-06");
    await page.locator(".buybox [data-add]").click();
    await expect(drawer.locator("[data-bag-line]")).toHaveCount(2);
    await expect(drawer.locator("[data-bag-total]")).toHaveText(PROMO ? "₦133,100" : "₦140,300");
    const checkout = decodeURIComponent((await drawer.locator("[data-checkout]").getAttribute("href"))!);
    expect(checkout).toContain("Silver Mist (SB-06, FUTURA body wave) × 1 = ₦15,500");
    expect(checkout).toContain(PROMO ? "Total: ₦133,100" : "Total: ₦140,300");

    await page.goto("/bag");
    await expect(page.locator("main [data-bag-line]")).toHaveCount(2);
    await page.locator("main").getByRole("button", { name: /Remove/ }).first().click();
    await expect(page.locator("main [data-bag-line]")).toHaveCount(1);
  });

  test("stickers: wholesale on FUTURA, Christmas promo on attachments; FUTURA wholesale at 10 bundles", async ({ page }) => {
    await page.goto("/shop");
    const futura = await page.locator('.grid > .card[data-line="FUTURA"]').count();
    const attachments = await page.locator('.grid > .card[data-line="Attachments"]').count();
    expect(attachments).toBeGreaterThan(0);
    await expect(page.locator(".grid > .card [data-ws-tag]")).toHaveCount(PROMO ? futura : futura + attachments);
    await expect(page.locator(".grid > .card [data-promo-tag]")).toHaveCount(PROMO ? attachments : 0);
    await expect(page.locator('[data-code="sb-02"] [data-ws-tag]')).toContainText("₦15,000");
    await expect(page.locator('[data-code="sb-02"] [data-ws-tag]')).toContainText("from 10 bundles");
    if (PROMO) {
      await expect(page.locator('[data-code="at-613"] [data-promo-tag]')).toContainText("Christmas promo");
      await expect(page.locator('[data-code="at-613"] [data-promo-tag]')).toContainText("₦4,900");
      await expect(page.locator('[data-code="at-613"] [data-promo-tag]')).toContainText("was ₦5,200");
      await expect(page.locator('[data-code="at-613"] .card-price')).toContainText("₦4,900 per pack");
    } else {
      await expect(page.locator('[data-code="at-613"] [data-ws-tag]')).toContainText("from 25 packs");
      await expect(page.locator('[data-code="at-613"] .card-price')).toContainText("₦5,200 per pack");
    }
    await page.goto("/");
    if (PROMO) {
      await expect(page.locator(".announce").first()).toContainText("Christmas promo: attachments ₦4,900 per pack (usually ₦5,200)");
      await expect(page.locator("[data-promo-tile]")).toContainText("per pack, any quantity");
    } else {
      await expect(page.locator(".announce").first()).not.toContainText("Christmas promo");
      await expect(page.locator("[data-promo-tile]")).toHaveCount(0);
    }

    await page.goto("/hair/sb-02");
    await expect(page.locator("[data-wholesale]")).toContainText("₦15,000 per bundle when you buy 10 or more bundles");
    await page.locator("[data-buy-wholesale]").click();
    await expect(page.locator(".buybox .qty-input")).toHaveValue("10");
    await expect(page.locator("[data-buy-total]")).toContainText("₦150,000");
    await expect(page.locator("[data-wholesale]")).toContainText("Wholesale price applied");
    const buyNow = decodeURIComponent((await page.locator("[data-buy-now]").getAttribute("href"))!);
    expect(buyNow).toContain("× 10 = ₦150,000, wholesale");
  });

  test("wholesale & distributors page: official price lists, WhatsApp, PDFs", async ({ page, request }) => {
    await page.goto("/");
    await page.locator("footer").getByRole("link", { name: "Wholesale & distributors" }).click();
    await expect(page).toHaveURL(/\/wholesale$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wholesale & distributors");
    const rows = page.locator("[data-trade-table] tbody tr");
    await expect(rows).toHaveCount(6);
    const table = (await rows.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    // Desktop has a Minimum column; phones show "from …" under the wholesale price.
    expect(table[0]).toMatch(/FUTURA ₦15,000 (from )?10 bundles ₦15,000/);
    expect(table[1]).toMatch(/Attachments ₦4,900 (from )?25 packs ₦4,900/);
    expect(table[2]).toMatch(/Kinky.*₦4,000 (from )?25 pcs ₦4,000/);
    expect(table[3]).toMatch(/French curls 24″.*₦6,500 (from )?25 pcs ₦6,300/);
    expect(table[4]).toMatch(/French curls 16″.*₦5,900 (from )?25 pcs ₦5,700/);
    expect(table[5]).toMatch(/French curls 10″.*₦5,500 (from )?25 pcs ₦5,300/);
    expect(await page.locator(".trade-table-wrap").evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
    expect(decodeURIComponent((await page.locator("[data-trade-distributor]").getAttribute("href"))!)).toContain(
      "https://wa.me/2349036857758?text=Hello SLAY BRAIDS, I'd like to become a SLAY distributor.",
    );
    expect(decodeURIComponent((await page.locator("[data-trade-order]").getAttribute("href"))!)).toContain("I'd like to place a wholesale order.");
    for (const pdf of ["/price-lists/slay-wholesalers-price-list.pdf", "/price-lists/slay-distributors-price-list.pdf"]) {
      const res = await request.get(pdf);
      expect(res.status(), pdf).toBe(200);
      expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
    }
  });

  test("unknown pages show the 404 page", async ({ page }) => {
    const res = await page.goto("/hair/sb-404-not-here");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page is not here.");
  });
});

test.describe("motion", () => {
  test("smooth scroll, reveals on scroll, header tucks away and returns", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/motion/);
    if (!isPhone(page)) await expect(page.locator("html")).toHaveClass(/lenis/);
    const last = page.locator(".grid > .card").last();
    await expect(last).not.toHaveClass(/is-in/);
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveClass(/is-in/);
    await page.mouse.wheel(0, 1600);
    await expect(page.locator("html")).toHaveAttribute("data-scroll-dir", "down");
    await expect(page.locator("html")).not.toHaveClass(/lenis-scrolling/);
    await page.mouse.wheel(0, -400);
    await expect(page.locator("html")).toHaveAttribute("data-scroll-dir", "up");
  });

  test("reduced motion: nothing hidden, no smooth scroll", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/motion|lenis/);
    expect(await page.locator(".grid > .card").last().evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("before the page script runs (or without it), nothing is hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto("/shop");
    expect(await p.locator(".grid > .card").first().evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    expect(await p.locator(".page-title").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await ctx.close();
  });

  test("hovering a card wipes in its other photos and film instead of zooming (desktop)", async ({ page }) => {
    test.skip(isPhone(page), "hover only");
    await page.goto("/shop");
    // A card with a film: the film wipes in and plays, then closes when the pointer leaves.
    const link = page.locator('[data-code="sb-02"] .card-link');
    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveClass(/has-alt/);
    await link.hover();
    const film = link.locator(".card-layer.card-video");
    await expect(film).toHaveClass(/is-on/);
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
    await page.mouse.move(2, 400);
    await expect(film).not.toHaveClass(/is-on/);
    // A card with several photos: the next photo wipes in.
    const multi = page.locator(".card-link.has-alt:not(:has(video))").first();
    await multi.scrollIntoViewIfNeeded();
    await multi.hover();
    await expect(multi.locator(".card-layer").first()).toHaveClass(/is-on/);
  });
});

test.describe("trust and accessibility", () => {
  test("only owner-confirmed prices, phone and handles appear", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const text = await page.locator("body").innerText();
      for (const m of text.match(/₦[\d,]+/g) ?? []) {
        const n = Number(m.slice(1).replace(/,/g, ""));
        // Unit prices, or multiples of them (bag and buy-box totals).
        const ok = [15500, 5200, ...TRADE_PRICES.flatMap((r) => [r.wholesale, r.distributor])].some((p) => n % p === 0);
        expect(ok, `${path}: ${m}`).toBe(true);
      }
      for (const m of text.match(/\+?\d[\d ]{9,}\d/g) ?? []) expect(m.replace(/\D/g, ""), path).toMatch(/^(234)?9036857758$|^0?9036857758$/);
      for (const m of text.match(/@[a-z0-9_.]+/gi) ?? [])
        expect(["@slayy_braids", "@futurabyslaybraids", "@slay.braids4", "@futura.by.slay"], path).toContain(m);
    }
  });

  test("no critical or serious axe violations", async ({ page }) => {
    // Checked at rest: fades are mid-way on load, so axe runs with reduced motion (same colours).
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of PAGES) {
      await page.goto(path);
      const r = await new AxeBuilder({ page }).analyze();
      const bad = r.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
      expect(bad.map((v) => `${path}: ${v.id} ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    }
  });

  test("search: unique titles and descriptions, canonicals, structured data", async ({ page }) => {
    const seen = new Set<string>();
    for (const path of ["/", "/shop", "/collections/futura", "/collections/attachments", "/hair/sb-02", "/hair/at-613", "/about", "/contact", "/wholesale"]) {
      await page.goto(path);
      const title = await page.title();
      const desc = await page.locator('meta[name="description"]').getAttribute("content");
      expect(seen.has(title), `duplicate title ${title}`).toBe(false);
      seen.add(title);
      expect(desc!.length, path).toBeGreaterThan(50);
      expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`https://www.slaybraid.com${path === "/" ? "" : path}`);
      expect(await page.locator('meta[name="robots"]').count(), path).toBe(0);
      for (const ld of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(ld);
    }
    await page.goto("/");
    const store = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(store["@graph"][0]).toMatchObject({ "@type": "Store", name: "SLAY BRAIDS", telephone: "+2349036857758" });
    await page.goto("/hair/at-613");
    const lds = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
    const product = lds.find((d) => d["@type"] === "Product");
    expect(product.offers.map((o: { price: number }) => o.price)).toEqual(PROMO ? [4900] : [5200, 4900]);
    expect(lds.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
  });

  test("empty collections stay out of search until they have products", async ({ page, request }) => {
    await page.goto("/collections/kinky");
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).not.toContain("/collections/kinky");
    expect(xml).not.toContain("/bag");
  });

  test("sitemap lists the shop pages", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/shop", "/collections/futura", "/about", "/contact", "/hair/sb-02"]) expect(xml).toContain(`https://www.slaybraid.com${p}<`);
  });
});
