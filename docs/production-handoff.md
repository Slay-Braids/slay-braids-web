# SLAY BRAIDS website: production handoff (27 Nov 2026)

**Production URL:** https://slaybraids.vercel.app (also https://slay-braids-web.vercel.app)
Source: `main`, merged from `claude/cool-ramanujan-0ln9mf` via [Slay-Braids/slay-braids-web#1](https://github.com/Slay-Braids/slay-braids-web/pull/1).

## What changed for production
- **Identity:**
  - The site palette is red #C60D13, sampled from the original logo, plus black and white.
  - The page that meets the hair is white, with a red edge line.
  - Gold/champagne accents, ivory and the pearl light shift are removed.
- **Kept as approved:** the 3D braid scene (anchor_v1), its lighting and the seven-chapter scroll, all unchanged. The lock test passes.
- **Logo:** the original SLAY BRAIDS logo file appears in the header, on the Chapter 3 page and in the footer, and as the favicon. It is trimmed of its transparent margin only.
- **Footage:**
  - Original footage from the brand Drive, with no grading and no audio.
  - Where it appears: the Chapter 2 craft film, the Chapter 3 portrait, Chapter 5 "The Looks" (4 looks) and the Chapter 6 lookbook.
  - Inventory: `docs/production-assets.md`; per-file provenance: `public/media/manifest.json`.
- **Copy:**
  - Only verified wording: the positioning line and "FUTURA by SLAY BRAIDS / FUTURA is a SLAY BRAIDS product line".
  - Placeholder copy is removed. No names, prices, claims, contacts or testimonials are published.
- **Enquiries:** no form, because there is no verified destination. The section says online enquiries are not open yet. `src/content/site.ts` (`enquiry.destination`) is where a confirmed destination goes.
- **Footage behaviour:**
  - Plays only while on screen, and loads only when first needed.
  - A header control pauses and resumes it (WCAG 2.2.2), and the header reappears when focused.
  - In reduced motion, footage never plays by itself.

## Hosting (Vercel, team slay-braids, project slay-braids-web)
- **Builds:**
  - Production builds from `main` (Next.js static export, Node 22).
  - Branch pushes and pull requests build protected Previews.
- **Access:**
  - Deployment protection (Vercel Authentication) covers deployment URLs.
  - The production domains are public.
- **Headers:** security headers (nosniff, referrer policy, frame options, permissions policy) and long-lived caching for hashed assets.
  - `X-Robots-Tag: noindex` is still on, so search engines are asked not to index the site until model releases are confirmed.
  - To allow indexing, remove that header from `vercel.json` and `robots` from `src/app/layout.tsx`.
- **Rollback:** every deployment stays listed in Vercel. Promote an earlier one, or revert the merge commit on `main`.

## Deployment history
- 27 Nov 2026: three unintended production records were created while setting up the project. All were removed or cancelled; one was briefly public (about 3 minutes) with no custom domain involved.
- See `docs/M3-handoff.md` §6 for the full account.

## Verification (27 Nov 2026, production deployment dpl_57g7vYJJf9yPZrQ8LY4xubJgPyZW from main 5ed8134)
- **Public access:**
  - https://slaybraids.vercel.app and https://slay-braids-web.vercel.app return 200 with no login, cookie or share token.
  - Previews still redirect to Vercel login (302).
- **Full test suite against the live domain (desktop 1440×900 and Pixel 7):** 63 passed, 1 skipped (by design), 2 failed.
  - The 2 failures are this sandbox's Node request helper, which cannot resolve hosts without the network proxy.
  - The same checks run with curl: all 18 video and poster files, the stills, the logo and the favicon return 200 with the correct types.
- **Smoke test, desktop and mobile:** 0 console errors, 0 failed requests, every image loaded; 404 page and security headers confirmed. Screenshots: `docs/review/prod/`.
- **Local suite on the release build:** unit 49/49; end-to-end 65 passed, 1 skipped.
- **CI on the final PR commit 1d90736:** 64 passed, 1 skipped, 1 failed. The failure is a runner infrastructure error (the browser lost its context during test setup), not an assertion.
- **Lighthouse (lab, compressed), static mode:** accessibility 100; LCP 0.76 s mobile, 0.22 s desktop; CLS 0; performance 99.
- **Not done:** real-device testing (Galaxy A26, iPhone Safari, Samsung Internet).

## Update 2 (27 Nov 2026): copy, FUTURA features, colour, simple view
- **Write-ups:** a hero subline and a text for each chapter. Each look and lookbook image is named and described (descriptions of what is visible, not official style or shade names).
- **FUTURA:**
  - The affordability story ("Made to look expensive. Priced not to be.") and an intro.
  - Six futura fibre features paraphrased from Kaneka's page (https://www.kanekalon.com/en/futura.html), without its product list.
  - Kaneka's own caveat on the heat figure ("180 °C … not a guaranteed value") is kept, and Kaneka is credited as the source.
  - Chapter 4 is longer so this can be read.
- **Colour:**
  - anchor_v2 replaces the champagne key light on the 3D braids with a neutral white key, to fit red, black and white.
  - Geometry, shader, pose and framing are unchanged.
  - Anchor and chapter stills were re-rendered; anchor_v1 files are kept.
- **Phone fallback:**
  - A "Simple view / Immersive view" switch (menu and footer), remembered on the device; `?view=simple` also works.
  - Phones with 2 or fewer cores and 4 GB or less memory, or on 2G, start in the simple view.
  - The frame-rate monitor now watches the whole visit. A sustained slowdown (e.g. a phone heating up) steps down to the lighter 3D, then to the simple view, with a short notice.
- **Search:** indexing is on (model consent confirmed), with a canonical URL, Open Graph and Twitter card (original logo on black), robots.txt and sitemap.xml.

## Adding new photos and clips from the Drive
1. Put the originals in the Drive folder "Slay shoot footages" (any size).
2. Add an entry to `CLIPS` (video segment: file, Drive id, start, duration) or `STILLS` (file, Drive id, frame time; a photo can be used directly) in `scripts/encode-brand-media.mjs`, then run it.
3. Reference the new base name in `src/content/media.ts`, with a short description of what is shown.
4. Build, test, push. Previews build automatically; merging to `main` deploys production.

## Update 3 (27 Nov 2026): bright identity, studio photographs
- **White by default:** the braids now sit on white (anchor_v3: white anchor world; light, geometry, shader, pose and framing as anchor_v2). The world behind the braids changes under the pages, so each chapter lifts into a new colour:

  | Chapters | World | Page across the hair |
  |---|---|---|
  | 1–3 | white | |
  | 3 | | black |
  | 4, FUTURA | SLAY red | |
  | 5, The Looks | white | |
  | 6, Lookbook | | red |
  | 7, The Promise | black | |
  | Ribbon, "Find your look", studio edit, enquiries | red, white, black, white | |

- **Header:** each part takes its colour from what lies under it; the white logo is used on red.
- **New sections:** a red brand ribbon (motion off for reduced motion), "Find your look" (the four looks, linking into Chapter 5), and "Braids in full colour" (the studio photographs).
- **Inspiration:** Lush Hair Africa (bold section heads, ribbon, style tiles). darlinghair.com refused automated access. Nothing was copied.
- **Studio photographs:** 12 photos from the Drive upload of 27 Nov ("Braids in full colour"); one is also the Chapter 3 portrait, and the logo card is the share image. Their provenance still needs to be confirmed (see `docs/production-assets.md`).

### Verification (27 Nov 2026, production deployment dpl_BqCCZ1Rf26Lg2zsFkP4TvvhtXKkc from main 4eb07e0, merged via [Slay-Braids/slay-braids-web#2](https://github.com/Slay-Braids/slay-braids-web/pull/2))
- **Public access:** https://slaybraids.vercel.app returns 200 with no login, with indexing allowed. robots.txt, sitemap.xml, og.jpg, the studio photos and the anchor_v3 stills are served with the correct types. Previews still redirect to Vercel login (302).
- **Smoke test, desktop 1440×900 and mobile 412×915:** 0 console errors and 0 failed requests. Every image in view loaded; the studio photos further down load lazily as you scroll. The 404 page works and the security headers are present. Screenshots are in `docs/review/prod-v3/`.
- **Local suite on the release build:** unit 51/51; end-to-end 71 passed, 1 skipped (by design).
- **Not done:** real-device testing (Galaxy A26, iPhone Safari, Samsung Internet).

## Update 4 (27 Nov 2026): dark mode, colours on every ground, FUTURA as a product
- **What the owner saw:** on a Samsung phone in dark mode the text was white on white, the reds were darkened and mismatched, and type crossed the braids. The cause was the browser's own "dark mode for websites" recolouring the page: the site declared light colours only, so Samsung Internet (and Chrome's auto-dark) inverted the page's colours but not the 3D braids. It was reproduced in Chromium with its forced-dark setting (`scripts/dev/forced-dark.mjs`).
- **Dark mode:**
  - The site follows the device's light/dark setting by default. A switch in the header (half-moon icon), the menu and the footer picks a theme, and the device remembers it; picking the system's own theme goes back to following it. `?theme=light|dark` also works.
  - The page now declares both colour schemes ("only light"/"only dark" when a theme is picked), so browsers' forced dark mode leaves it alone. This is checked in the tests.
- **Colours by tone:** every world, page and type colour now comes from a tone that each theme maps to a colour:

  | Tone | Light theme | Dark theme | Where |
  |---|---|---|---|
  | paper | white | black | Chapters 1–3 and 5, Find your look, Enquiries |
  | inverse | black | white | Chapter 3 and 4 pages, Chapter 7 |
  | red | SLAY red | SLAY red | Chapter 4 world, Chapter 6 page, ribbon |

  The studio gallery and the footer are black in both themes. Small red type on black uses a lighter red (#FF5A5F, 6.1:1); display-size red stays SLAY red.
- **Dark stills:** the same locked scene rendered on the black world. They are the anchor (`anchor_v3-dark-*`) and the Chapter 2, 3, 5 and 7 stills (`*-dark-*`); Chapter 4 is red in both themes, so it has one still. The light theme is unchanged from Update 3. The lock test still passes.
- **Legibility:**
  - Header controls sit on a soft blurred pill of their ground colour.
  - Phones get a taller reading field behind the hero headline, and the desktop hero and Chapter 7 fields are wider, so braids no longer cross the type.
  - On phones, the FUTURA intro sits right under its title, and the feature list then replaces both, so there is no empty band of red.
- **FUTURA:** presented as one of SLAY BRAIDS' products, not a brand: no wordmark treatment (spaced letters on the page). It is set as a chapter title under "A SLAY BRAIDS product". The intro reads "FUTURA is one of our products…", the source note says other hair brands use futura fibre too, and the footer reads "FUTURA is a SLAY BRAIDS product." A FUTURA logo is no longer on the list of missing items.

## Update 5 (27 Nov 2026): WhatsApp, photos confirmed
- **WhatsApp:** the owner confirmed the SLAY BRAIDS WhatsApp number, +234 903 685 7758, and it is now the enquiry channel.
  - Where it appears: a floating chat button (bottom right on every page; a green circle on phones, a "WhatsApp" pill on larger screens), "Chat on WhatsApp" in Enquiries with the number, a link in the menu and the number in the footer.
  - Every link opens `https://wa.me/2349036857758` with a short greeting filled in. The site itself has no form and sends nothing.
  - The number lives in `src/content/site.ts` (`contact.whatsapp`).
- **Studio photographs:** the owner confirmed they are real photographs.
- **Contact details (owner, 27 Nov 2026):**
  - Address: 11 Udeco Medical Road, Chevy View Estate, Chevron Drive.
  - Instagram @slayy_braids and @futurabyslaybraids; TikTok @slay.braids4 and @futura.by.slay.
  - Shown in Enquiries ("Visit us", "Follow us") and in the footer, as text links (no platform logos). Orders are taken on WhatsApp for now; full online ordering comes later.
- **Privacy policy:** a plain-language draft for management to review (with a lawyer) is in Claude Docs. It is not on the site yet.
- **Samsung Internet:** it still darkened the page after Update 4. The dark tokens are now also set under `@media (prefers-color-scheme: dark)` in the stylesheet, which Samsung Internet is believed to look for before forcing its own dark mode. Chrome's forced dark was already handled; Samsung Internet itself cannot be tested here and needs a check on a real phone.
- **FUTURA features on phones:** shown in two pages (01–03, then 04–06) as you scroll, so the list fits the screen even with large text settings.

## Update 6 (30 Nov 2026): the simple view, its own design
- **Why:** the owner found the simple view looked like "a throw up of immersive view": cropped 3D stills, full-screen frames with gaps, scroll instructions, outline numerals.
- **Now an editorial layout of its own:**
  - Studio-photography hero (main photo, inset photo, red block).
  - The Craft beside its film.
  - An inverse band with the portrait and the brand statement.
  - FUTURA on red, with the six features in a grid.
  - The Looks as a swipeable carousel. Previous and Next slide it, the counter follows, and it is keyboard-focusable.
  - A staggered lookbook collage on red, then the promise centred on the inverse ground.
- **Same content and accessibility tree as the immersive view; both themes.** No 3D stills or page edge are used or downloaded in the simple view. The anchor still stays only as the immersive view's first frame.
- **Who sees it:** anyone who picks the simple view (menu or footer), phones that start in it (weak devices, 2G), reduced motion, and any step down from the 3D.

## Update 7 (13 Dec 2026): the hair catalogue
- **Section 2 of the home page**, straight after the hero: "Shop the hair".
  - Filters by texture (straight, body wave, spiral curl, curly). The first 8 bundles show, then "Show all 28 colours".
  - Each card shows the picture, a video badge where there is a video, the title, colour and texture, "Price on request" and the code.
- **A page per bundle** (`/hair/sb-01` … `/hair/sb-28`):
  - Gallery: the photo, plus the bundle video where there is one.
  - Title, colour, texture and "Price on request" (with "Ask us for today's price").
  - "Order on WhatsApp" opens a chat with a message naming the bundle's code. Also "Ask a question".
  - About, Details (code, colour, texture, "Length, packs and price: ask us on WhatsApp"), How to order, previous/next colour, more of the same texture, and the footer with contacts.
  - No cart and no payment yet. When Paystack is ready, "Add to bag" and checkout go on these pages; each bundle already has a stable code and a `price` field.
- **Names and prices:**
  - Bundles are "Colour NN" until SLAY BRAIDS sends the colour names: fill `name` in `src/content/catalogue.ts`.
  - The colour and texture shown are plain descriptions of the pictures, not product names.
  - The numbered sheet for naming is `docs/catalogue-colour-sheet.jpg`. Prices go in `price` (naira).
- **Media:**
  - 24 bundle photos and 15 bundle videos from the Drive (8–13 Dec), resized only, with no grading and audio removed: `public/media/catalogue/`, provenance in `manifest.json`, script `scripts/encode-catalogue.mjs`.
  - Videos were paired with photos only where colour and texture match without doubt. Four bundles have a video but no photo (SB-04, SB-26, SB-27, SB-28) and use a frame of the video.
  - About 18 more bundle videos are not used yet, and neither are the install videos (IMG_2829–2870) or the finished-look videos (IMG_2909–3018).
- **Immersive view:** the catalogue is opaque and above the 3D. While it passes, the story waits at the end of the hero, rendering pauses while it covers the screen, and afterwards the story continues exactly where it stopped (`watchStoryGap` in `src/experience/chapters/viewport.ts`). Links, rotation and tests go through the same map.

- **Price (owner, 13 Dec 2026):** every hair is ₦15,500 (`PRICE_NGN` in `src/content/catalogue.ts`). It appears on the cards, the bundle pages (price, About, Details), in the WhatsApp order message and in the pages' product data for search engines. To change one bundle, set its `price`.
- **Names (owner, 14 Dec 2026):** official colour names for 20 of 23 bundles (`src/content/catalogue.ts`; sheet: `docs/catalogue-colour-sheet.jpg`).
  - SB-02 is Honey Bliss, photo and video.
  - SB-25 was split: the photo is Sapphire, and the video is Ashy (SB-29).
  - SB-03 and SB-27 were removed: several colours stacked together, not one bundle.
  - Same name and texture became one product with all its pictures: SB-09 + SB-10 (Honey Bliss), SB-15 + SB-16 (Champagne Glow), SB-19 + SB-20 + SB-21 (Amara Magic). The old pages redirect (`vercel.json`).
  - Named bundles show the name and texture; the plain colour description shows only until a bundle is named.
  - SB-11, SB-22 and SB-23 are still unnamed.

## Update 8 (14 Dec 2026): catalogue ranges, the slaybraid.com address
- **Ranges** (owner): the catalogue filters are now All · FUTURA · Attachments · Kinky · French curls.
  - FUTURA opens a second row: All FUTURA · Straight · Body wave · Spiral curl · Curly.
  - Attachments, Kinky and French curls are by colour only. Each bundle has a `line` in `src/content/catalogue.ts`; a non-FUTURA bundle has no `texture`.
  - Every bundle photographed so far is FUTURA. The other ranges show a note ("… coming to the catalogue soon. Ask us on WhatsApp what's in stock.") until their bundles are added.
  - Cards and pages read "FUTURA · Straight" etc. A bundle page shows "FUTURA by SLAY BRAIDS" with its range in the breadcrumb and details, and the WhatsApp order names the range.
- **Address:** the owner's domain is live (slaybraid.com redirects to www.slaybraid.com). Canonical links, social previews, product data, robots.txt and the sitemap now use https://www.slaybraid.com (`SITE_URL` in `src/content/site.ts`). The sitemap is generated at build and lists every bundle page.
- **Adding bundles to a range:** add the photos/videos to `BUNDLES` in `scripts/encode-catalogue.mjs` (with their Drive ids), run `ONLY=<codes> node scripts/encode-catalogue.mjs`, then add the bundles to `BUNDLES` in `src/content/catalogue.ts` with their `line` (and name and price).
- **Attachment prices (owner, 15 Dec 2026):** ₦5,200 per pack retail; wholesale ₦4,700 per pack, from 25 packs (`ATTACHMENT_PRICING` in `src/content/catalogue.ts`).
  - Until the photos arrive, the empty Attachments tab shows these prices.
  - Each attachment added with `attachment(code, name, look, photos, videos)` gets them on its card ("₦5,200 per pack"), on its page (with the wholesale line, an "Order wholesale" WhatsApp button and a Wholesale row in Details), and in its product data (a second offer, minimum 25).
  - Attachment photos will arrive on the Drive named by colour, ending in "AT": the name before "AT" is the colour name.
- **Attachments added (15 Dec 2026):** 13 packs from the Drive files ending in "_AT" (Ginger1b too, owner). Each has a photo; all but 33 and 530 also have a video.
  - Codes `at-<colour>` (e.g. `/hair/at-613`). Titles are the colour numbers as on the files: Colour 2, 4, 12, 27, 30, 33, 35, 99, 99 B, 530, 613, Ginger and Ginger 1B.
  - 99_AT and Color99_AT are two takes of the same pack (owner): one product, "Colour 99", with both photos and videos. `/hair/at-99b` redirects to it. That leaves 12 attachments.
  - Price ₦5,200 per pack; wholesale ₦4,700 per pack from 25 packs. Pages say "one pack".

## Update 9 (15 Dec 2026): The Craft, new film and detail
- **New film:** the Craft film is a 12.6 s montage of a SLAY BRAIDS install from the owner's install videos (IMG_2833, 2838, 2844, 2853, 2870; Drive, 8 Dec), with short cross-fades.
  - The scenes: the model with two bundles of copper curls, cornrows braided close to the scalp, the curls sewn along the braids, combing and styling, the finished look.
  - Posters show the finished look. The film is about 3.3 MB at 720p and 5.8 MB at 1080p, and loads only when on screen. Script: `scripts/encode-craft.mjs`.
- **Detail:** a new intro and four steps (Choose the hair, Braid the base, Sew it in, The finish), each with a still and a sentence describing what the footage shows (`craft` in `src/content/site.ts`).
  - Simple view: step cards (4 across on desktop, 2 on phones).
  - Immersive: a compact numbered list on desktop; on phones the steps stay for screen readers only.

## Update 10 (15 Dec 2026): a simple catalogue shop
- **Why:** management asked for a simple catalogue website, nothing immersive, laid out like a standard online hair shop. The 3D scene, the chapters, the simple/immersive switch and dark mode are gone (with three.js, GSAP and Lenis).
- **Colours:** white pages with the logo card's burgundy `#780107` and cream `#F5E6CF` (sampled from the Drive logo card, cream "Slay" on burgundy). The site is light only (`color-scheme: only light`), so phones' forced dark mode leaves it alone.
- **Pages:**
  - Home: announcement bar, header, hero (studio group photo; a single portrait on phones), Shop by collection, Shop our collection (8 products), a wholesale band, social links, footer.
  - `/shop`: every product, with Filter and sort (range, FUTURA texture, featured/name/price).
  - `/collections/futura`, `/collections/attachments`, `/collections/kinky`, `/collections/french-curls`: one range each. Kinky and French curls show "coming soon" until their products are added. `/collections` and `/collections/all` redirect to `/shop`.
  - `/hair/<code>`: product page with photo/video gallery, price (wholesale line for attachments), quantity, Add to bag, Buy it now, Hair details, Share, You may also like.
  - `/bag`, `/about` (positioning, The Craft film and steps, FUTURA, the studio photos), `/contact`, and a 404 page.
- **Bag and checkout:** the bag is kept on the visitor's device (localStorage `slay-bag`). Attachments switch to ₦4,700 per pack at 25 packs on their own. "Checkout on WhatsApp" and "Buy it now" open WhatsApp (+234 903 685 7758) with the order written out: each item, quantity, line total, wholesale where it applies, the total, then Name and Delivery address. No online payment yet; when Paystack is ready it replaces the WhatsApp step in `BagView.tsx` and `BuyBox.tsx`.
- **Search:** the header search looks through names, codes, colours and ranges.
- **Code:** `src/components/shop/*` (shell, bag, cards, browser, gallery, buy box), `src/components/catalogue/ProductPage.tsx`, `src/app/*`. Collections are `COLLECTIONS` in `src/content/catalogue.ts`. Styles: `src/styles/globals.css`.
- **Tests:** `tests/e2e/shop.spec.ts` (desktop and Pixel 7): structure, navigation, filters and sort, search, gallery, quantity and the wholesale switch, bag totals and the WhatsApp text, 404, sitemap, axe (no serious or critical issues), and a guard that only the owner's prices, phone number and handles appear. Unit tests cover the bag pricing and order text.
- **Owner, 15 Dec 2026:** don't use "Premium look. Affordable price."; just say SLAY BRAIDS. The home hero, the About heading, the footer and the page titles now read "SLAY BRAIDS", and the line was removed from `src/content/site.ts`.
- **Hero film (owner, 15 Dec 2026):** the home hero is now a video of a model showing off her hair, not the studio photo. For now it's the platinum-waves clip (IMG_2471): she runs her hands through her hair, flips it and lifts it. On desktop it sits beside the SLAY BRAIDS title on burgundy; on phones it fills the screen behind the title. It's muted, loops and plays on arrival; with reduced motion it stays on its still. The owner will add a new video to the Drive to replace it: encode it like the look clips (720/1080 MP4 plus posters) and point `heroClip` in `src/content/media.ts` at it.
- **Motion (owner, 15 Dec 2026: "fluid scrolling, and animations at least"):** still a simple shop, but it moves.
  - Smooth, inertial scrolling for mouse wheels and trackpads (Lenis); phones keep their own native scrolling. It pauses while the menu, search or bag is open.
  - Sections, collections and products fade up as they scroll into view, a row at a time. Each page fades in on arrival.
  - The header tucks away while you scroll down and comes back when you scroll up.
  - The announcement bar scrolls its messages by (WhatsApp number, wholesale from 25 packs, FUTURA ₦15,500, attachments ₦5,200 per pack); it pauses on hover.
  - Hero: the title rises in, the buttons follow, the film settles in and drifts slower than the page as you scroll past.
  - Product cards: the photo eases closer on hover, and cards with a video play it on hover (desktop mouse only, loaded only then). "Add to bag" turns to "Added ✓" and the bag count bumps.
  - Buttons fill on hover; nav links draw an underline; the menu, bag and search slide in.
  - Home has a new "From the studio" strip: the 12 studio photos scroll slowly by (pauses on hover) with a link to About.
  - With reduced motion (phone or computer setting), all of it is off: nothing is hidden, no smooth scrolling, the hero film stays still, the bar and strip stand still.
  - Nothing is ever hidden before the page script is ready (slow connections show the page as normal); only what is below the fold waits to fade up.
  - Code: `src/components/shop/Motion.tsx`, `src/app/template.tsx`, "Motion" at the end of `src/styles/globals.css`. Tests: the "motion" block in `tests/e2e/shop.spec.ts`.
- **Wholesale price (owner, 15 Dec 2026):** attachments wholesale is now ₦4,900 per pack (was ₦4,700), still from 25 packs; retail stays ₦5,200. Changed in `ATTACHMENT_PRICING` and the texts that quote it (home wholesale band, Contact, the Attachments collection blurb).

## Update 11 (15 Dec 2026): search (SEO) and speed
- **What search engines read:**
  - Home: the shop's details as structured data (`Store`: name, address as given, WhatsApp number, Instagram and TikTok pages, logo) and the website (`WebSite`). Title "SLAY BRAIDS: braiding hair, FUTURA bundles and attachments" and a description with the ranges and prices.
  - Product pages: a search title per product ("Honey Bliss FUTURA straight hair, SB-02 · SLAY BRAIDS"), a written description (also shown on the page), product data with price, wholesale offer for attachments, colour, category and condition, and breadcrumbs.
  - Shop and collections: product lists and breadcrumbs. Collections with no products yet (Kinky, French curls) are hidden from search (`noindex`) and left out of the sitemap until products are added; this happens on its own.
  - Sitemap: every indexable page with its last update and product photos (for image search). Language `en-NG`.
  - All of it in `src/content/seo.ts`. Only owner-confirmed facts; no city is added to the address.
- **Speed (Google ranks on it):** the home hero now shows a small still of the film at once and loads the film only after the page has loaded, then fades it in. Lighthouse (lab, simulated slow 4G on mobile): mobile home 87 (was 64; main image 3.9 s, was 21.6 s), desktop home 100, mobile shop 99, mobile product 88; SEO, accessibility and best practices 100 on all four. Product pages load their main photo first. `pnpm build && COMPRESS=1 pnpm perf:lighthouse` (results in `docs/perf/`).
- **Owner steps (need the owner's accounts):**
  - Google Search Console: add the property `slaybraid.com` (Domain), verify (DNS record in Vercel, or send the HTML-tag code and it goes in `GOOGLE_SITE_VERIFICATION` in `src/content/seo.ts`), then submit `https://www.slaybraid.com/sitemap.xml`.
  - Google Business Profile for the shop at the address, linking to the site and WhatsApp: the biggest step for local searches.
  - Bing Webmaster Tools can import from Search Console.
  - Put the website link in the Instagram and TikTok bios.
- **Hero photo (owner, 16 Dec 2026):** the home hero is now the studio portrait in long black braids and a red top (the same Drive photo as "studio-black-long" in the studio edit), replacing the platinum-waves film. `heroPhoto` in `src/content/media.ts`; the film component was removed. Lighthouse mobile home 96–97 (main image 0.8 s, was 3.9 s with the film), desktop 100.

### Update 12: FUTURA wholesale, price-tag stickers, hover previews

- FUTURA wholesale confirmed by the owner: ₦13,500 per bundle from 12 bundles (retail ₦15,500). Attachments stay ₦4,900 per pack from 25 packs (retail ₦5,200).
- Every product card carries a burgundy "Wholesale" price-tag sticker with the wholesale price and minimum. Product pages have a "Wholesale available" box with a one-tap "Buy wholesale" button that sets the quantity to the minimum. The home page has a wholesale band with one tile per range. The announcement bar, Contact page, structured data and search descriptions include both wholesale prices.
- The minimum counts per product (per colour), as before. If mixed colours should count towards 12 bundles or 25 packs, that is a small change in `unitPrice` and `bagOrderText` in `src/content/catalogue.ts`.
- Hovering a card (desktop mouse) no longer zooms when the product has more photos or a video. Those wipe in one after another as a circle that opens from the pointer, and the video plays. Single-photo cards keep the gentle zoom. Touch screens and reduced-motion settings show the cover photo only.
- Follow-up (Safari on an Intel iMac): the hero showed hovered product photos drawn over the model photo, and hovering looked like a zoom. Causes: Mac Safari mis-draws video inside an animated clip-path, and the 2 MB card videos showed only their first frame (almost the cover) while loading. Fixes: cards now use a 360-wide hover clip (`-360.mp4`, about 250 KB, made by `scripts/encode-catalogue.mjs`); the video fades in only once it is playing and is never clipped; idle hover layers are hidden instead of kept on the GPU; the hero's scroll-linked drift was removed. Checked in WebKit 26.6 (Linux); a real Mac Safari check is still worth doing.

### Update 13: Christmas promo on attachments

- Owner, 17 Dec 2026: attachments ₦4,900 per pack retail for Christmas, instead of ₦5,200. No end date was given.
- Shown everywhere attachment prices appear: a cream "Christmas promo" price-tag sticker on attachment cards (₦4,900, was ₦5,200), the crossed-out usual price beside the price, a promo pill and box on product pages, the bag and WhatsApp order text ("…, Christmas promo"), the top announcement bar (first message), the home wholesale band, the Contact page, the attachments collection text, search descriptions and structured data.
- The attachment wholesale offer (₦4,900 from 25 packs) is hidden while the promo runs, because it equals the promo price. FUTURA wholesale is unchanged.
- To end the promo, set `ATTACHMENT_PROMO` to `null` in `src/content/catalogue.ts` and redeploy. Everything returns to ₦5,200 retail and ₦4,900 wholesale from 25 packs (the tests then need their promo expectations switched back).
- Follow-up (17 Dec): the promo ends on its own. Owner: "By January 6th it should auto revert to original price". It runs until midnight Lagos time as 6 January 2027 begins (`ATTACHMENT_PROMO_ENDS`). Prices are decided once per build (`BUILD_TIME` in `next.config.ts`), so any build from then on shows ₦5,200 retail and ₦4,900 wholesale from 25 packs. A scheduled task rebuilds production at 00:05 on 6 January (Lagos) and checks the live prices. If it ever did not run, any deploy after that time (or "Redeploy" in Vercel) reverts the prices. Rehearse a date with `BUILD_TIME=$(TZ=Africa/Lagos date -d "2027-01-06 00:01" +%s000) pnpm build`; the tests follow the same variable.

### Update 14: official wholesalers and distributors price lists

- Source: SLAY LTD "Official wholesalers price list" (minimum order 10 pieces) and "Official distributors price list", received 21 Dec 2026. The PDFs are served from `/price-lists/` and the prices live in `src/content/trade.ts`.
- New page `/wholesale` ("Wholesale & distributors"): both lists in one table (FUTURA, attachments, kinky, French curls 24″/16″/10″), "Order wholesale" and "Become a distributor" WhatsApp buttons, and PDF downloads. It is linked in the header ("Wholesale"), the phone menu, the footer, the home wholesale band, the Contact page and the empty Kinky and French curls collections, and it is in the sitemap.
- The shop's wholesale terms follow the official list: FUTURA ₦15,000 per bundle from 10 bundles (was ₦13,500 from 12); attachments, kinky and French curls from 25 pieces (owner, 21 Dec: "Futura is the only one for 10pcs, attachment and the rest are 25pcs for the wholesalers"). Attachments stay ₦4,900 per pack from 25 packs. During the Christmas promo, attachments are ₦4,900 at any quantity anyway.
- Minimums are applied per product line in the bag (10 bundles of one FUTURA shade, 25 packs of one attachment colour), as before. The /wholesale table shows a Minimum column (folded under the wholesale price on phones). If mixed colours should count together, it is a small change to `unitPrice`.
- Distributor prices are shown publicly as asked; distributor orders are arranged on WhatsApp (no minimum is stated on that list).
