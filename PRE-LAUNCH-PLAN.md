# Sun Industries, Pre-launch Plan (while we wait for the client)

Started 2026-12-10. The client answers on Monday (2026-12-14). Everything we can do without her answers is done in the batches below, so after Monday only her content is left to drop in.

Status on 2026-12-10: Batches 1 to 5 are done. Only Batch 6 (client content) and the Your calls items are left.

Status key: **Done**, **In progress**, **Waiting on client**, **Your call** (a decision for Rasik, not the client).

---

## Batch 1: Inspiration and design audit (Done)

### What industry-leading window and door sites do

Sources: the 2026 inspiration study in the plan doc (https://claude.ai/artifact/SqbryzuoHZeHtTzVZ8gPZe), plus fresh research on window/door marketing, conversion and AI search (links at the end).

| Pattern | Who does it | Do we have it? |
|---|---|---|
| One clear first action above the fold ("free site visit / free quote") | Fenesta, Encraft, most US window brands | Yes: "Book a free site measurement" + WhatsApp |
| Click-to-call phone always visible | Local trade sites, WebFX examples | Yes (header) |
| Real project photos as proof, big and tappable | All top sites | Yes (gallery + lightbox); need more photos from client |
| Spec transparency (profile, reinforcement, glass, warranty) | Fenesta, Rehau-based fabricators | Yes, and stronger than most (our main angle) |
| Show where you are: every office, map, hours | Multi-branch brands | Partly: towns shown, addresses waiting on client |
| Reviews near the decision point | All | Yes (demo reviews until real ones arrive) |
| Fast on mobile, no blocking intro | Google guidance, every benchmark | **No: the loader blocks the page for about 6 seconds on first visit** |
| Structured data that matches what the page shows | Google guidance | **No: only FAQ schema today** |
| Answer-first FAQ and facts that AI answers can quote | AEO guidance 2026 | Partly: 5 FAQs |

What the research says about AI search (AEO) in 2026: there is no special "AI schema". Google says AI Overviews use the same signals as normal search, and that structured data must match the visible page. Local AI answers name only 3 or 4 businesses, so accurate, consistent facts (name, phone, address, hours, services) on the site, Google Business Profile and listings matter most. `llms.txt` has weak evidence (most files get no traffic), so it's a cheap extra, not a priority.

### Audit of the current site

Good already: clear offer and spec angle, consistent brand, content stored as data (easy to update), enquiry form with a WhatsApp fallback, 6 fast static pages, clean code after the 2026-12-10 refactor.

Problems found, and the batch that fixes each:

| # | Problem | Impact | Fixed in |
|---|---|---|---|
| 1 | Page titles are weak ("Home · Sun Industries") | Search ranking and click-through | Batch 2 |
| 2 | No canonical URL, Open Graph or Twitter tags; WhatsApp/Facebook link previews show no image | Shares look broken | Batch 2 |
| 3 | No sitemap.xml, robots.txt or 404 page | Indexing | Batch 2 |
| 4 | No LocalBusiness, Service or Breadcrumb schema | Local search, AI answers | Batch 3 |
| 5 | FAQ is short, and facts are spread around the pages | AI answers can't quote us | Batch 3 |
| 6 | Photo file names like `WhatsApp Image 2026-09-04...` and `DOrr.jpeg`; every photo has the same alt text | Image search, accessibility | Batch 4 |
| 7 | Two photos are phone screenshots with Google Maps buttons visible | Looks unprofessional | Batch 4 |
| 8 | Build is 17 MB: 4.3 MB of unused `public/images`, and 3 PNG photos of 2-3 MB each are copied into the build | Client hosting is nearly full | Batch 4 |
| 9 | Loader holds the page for about 6 s on first visit | Bounce, Core Web Vitals | Batch 4 (your call) |
| 10 | No skip-to-content link; `lang="en"` instead of `en-IN` | Accessibility, regional signal | Batch 4 |
| 11 | No visible breadcrumbs on inner pages | Orientation; breadcrumb schema needs visible match | Batch 5 |
| 12 | No quick "at a glance" facts block | Scanning, AI answers | Batch 3 / 5 |

---

## Batch 2: Technical SEO (Done)

- [x] One place for the site URL: `site` in `astro.config.mjs`. Until the client domain is known it uses the live preview `https://sun-industries.vercel.app`, and every build prints a warning as a reminder. **Must be changed before launch** (one line, or set `SITE_URL`).
- [x] Keyword titles under 65 characters and descriptions under 160 on every page (for example "uPVC Windows & Doors in Nagercoil, Salem & Hosur | Sun Industries")
- [x] Canonical URL, Open Graph, Twitter card and a 1200x630 share image on every page (WhatsApp and Facebook previews now show a picture)
- [x] `sitemap.xml` (lists every page automatically), `robots.txt`, `llms.txt`
- [x] 404 page (`noindex`, links to products, enquiry and home)
- [x] `lang="en-IN"`, skip-to-content link
- [x] `public/.htaccess` for Apache/cPanel hosting: 301 redirects for the old pitch URLs, 404 page, gzip, 1-year caching for hashed files. Ignored on other servers.

## Batch 3: Structured data and AEO (Done)

- [x] Sitewide JSON-LD: `WebSite` + `HomeAndConstructionBusiness` (name, founder, 2006, phone, Nagercoil office plus Salem and Hosur as departments, 3 product groups, ₹330 per sq ft, areas served). Street address, hours, email and map links fill in automatically once `offices.json` and `business.json` have them.
- [x] Products page: `Service` with `Offer` and ₹330 per sq ft unit price
- [x] `BreadcrumbList` on every inner page, matched by visible breadcrumbs
- [x] FAQ from 5 to 11 answer-first questions (price, types, fitting, time, warranty, frame spec, glass, free measurement, mosquito mesh, area, since when). Prices and specs come from the data files through `{tokens}`, so the answers can never disagree with the spec table.
- [x] `llms.txt`: plain-text facts, pages and FAQ for AI assistants, built from the same data
- Skipped on purpose: a separate "at a glance" block. The products page spec table and the FAQ already state every fact; a third copy would be clutter.
- Not added on purpose: star-rating schema from Google reviews (Google ignores self-published review stars for a business about itself).

## Batch 4: Performance, images and accessibility (Done)

- [x] Photos renamed to descriptive names (`upvc-french-doors-white.jpg` instead of `WhatsApp Image 2026-09-04...`), each with its own alt text; the build fails if a new photo has no alt text
- [x] Google Maps buttons and phone status bars cropped out of the 2 screenshot photos
- [x] 3 PNG photos converted to JPEG (7.1 MB to 0.74 MB), duplicate product photo removed
- [x] Hero picture (a staged image, not real work) moved out of the Our Work gallery
- [x] Unused `public/images` deleted (4.3 MB, still in git history)
- [x] Build size: **17 MB to 5.9 MB**
- [x] Above-the-fold photos on Products and About load immediately (faster largest paint)
- [x] Check on all 7 pages: one H1, no skipped heading levels, no image without alt, no unlabelled link or button, 404 returns status 404
- [x] `SHOW_LOADER` switch in `src/lib/flags.ts` (still `true`; see Your calls, A)

## Batch 5: Design enhancements (Done)

- [x] Visible breadcrumbs on inner pages
- [x] 404 page in the site style
- [x] Our Work page now uses the shared page heading
- [x] Earlier the same week: gallery gap fix, mosquito mesh tile, product preselect fix (see PROJECT-STATUS.md, 2026-12-10)

## Batch 6: Client content drop-in (Waiting on client)

Done in minutes once the answers arrive, because every slot is already wired to a data file.

---

## Waiting on the client (answers due Monday)

| # | What we need | Where it goes |
|---|---|---|
| 1 | Full address, Google Maps link, phone and opening hours for each office (Nagercoil, Salem, Hosur) | `src/content/offices.json`, schema, contact page |
| 2 | Business email, and the email that should receive website enquiries | `business.json`, Web3Forms key |
| 3 | Domain name and hosting login (and whether the domain is new) | `src/lib/site.ts`, deploy |
| 4 | Google Business Profile link for each office (if they have one) | Schema `sameAs`, review links |
| 5 | About 8 more window/door photos (we have 12 of 20) and at least 1 of mosquito mesh | Gallery, mesh tile, products page |
| 6 | 5 real customer reviews with permission to publish (name + town) | `reviews.json` (replaces the demo ones) |
| 7 | Logo files (SVG or high-res PNG) and brand colours | Header, footer, share image |
| 8 | uPVC profile brand | Spec table, schema |
| 9 | Is ₹330 per sq ft a starting rate or a flat rate, and what does it include (glass, fitting, GST)? | Products page, FAQ, schema |
| 10 | Warranty terms (what the 20 years covers) | Products page warranty note |
| 11 | Are photos `door-lotus-frosted-glass`, `casement-windows-floral-glass` and `double-door-floral-glass` their own work? They show decorative printed glass | Gallery |
| 12 | Founder name spelling as it should appear (now "Mr. A. Iyappan") | About page, schema |

## Your calls (Rasik)

| # | Decision | My recommendation |
|---|---|---|
| A | Keep the Sun loader? It hides the page for about 6 s on a first visit. | Turn it off for launch (`SHOW_LOADER = false`). Keep the code for later. |
| B | Home H1 says "Windows and doors for Nagercoil, with 20 years behind them": it leaves out "uPVC" (the main search word) and 2 of the 3 offices | "uPVC windows and doors for Nagercoil, Salem and Hosur" (one line in `HomeLanding.astro`) |
| C | Separate pages per town (Salem, Hosur) would rank better for "uPVC windows Salem" | Offer later as an add-on; Plan 1 is 6 pages |
| D | Commit and push this work | Waiting for your go-ahead |
| E | After launch: submit the sitemap in Google Search Console and check the business in Google Business Profile for each office | Needs the domain and the client's Google account |

## Future admin panel (not now)

No admin is built. If the client asks later, nothing has to be rebuilt: every fact, product, office, FAQ and review already lives in JSON files under `src/content/`. A free git-based editor (Keystatic, Decap CMS or TinaCMS) can edit those files directly and rebuild the site. Rough effort then: 1 to 2 days.

## Sources

- Mordor Intelligence, India uPVC companies: https://www.mordorintelligence.com/industry-reports/upvc-doors-and-windows-market-in-india/companies
- Fenesta: https://fenesta.com and https://www.fenesta.com/premium-windows-and-doors/get-quote
- Encraft buyer guide: https://www.encraft.in/best-upvc-doors-and-windows-brand-in-india-2026-buyer-guide
- WordStream on Google's AI search guidance: https://wordstream.com/blog/google-ai-search-guidelines
- BrightLocal local AEO checklist: https://www.brightlocal.com/learn/local-aeo-checklist/
- Search Engine Journal, AEO in 2026: https://www.searchenginejournal.com/google-visibility-in-2026-depends-on-aeo/564227/
- Threekit, door and window marketing benchmark 2026: https://www.threekit.com/blog/door-window-company-marketing-benchmark-2026
- CyberOptik, best window and door websites: https://www.cyberoptik.net/blog/best-window-and-door-website-designs/
- WebFX, window and door lead generation: https://www.webfx.com/blog/home-services/window-door-companies-lead-generation-guide/
