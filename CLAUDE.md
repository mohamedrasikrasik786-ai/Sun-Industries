# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**STOP: read `HANDOVER.md` first, before running or changing anything** (and `HANDOVER-PRIVATE.md` if it exists). It has the current state, the next steps, how the domain and hosting connect, and what is missing. Keep it up to date.

## Project

Marketing site for **Sun Industries** (Tamil Nadu, workshop in Nagercoil, also in Nalloor): **uPVC windows, uPVC doors and mosquito mesh only**. Rasik confirmed on 2026-12-08 that they do not do steel windows/doors, cutting, pipe clamps or printing, even though the quotation and the pitch site mentioned them; never add those back. The contracted scope is **Plan 1: 6 pages** (Home, About, Products & Services, Our Work, Reviews & Questions, Contact), no client editing, no backend. Astro 7 + Tailwind CSS 4, static output. It began as a client pitch (deployed at https://sun-industries.vercel.app) and the client has since approved it. GitHub: push branch `plan1-structure` to the remote `personal` (`origin` refuses us).

**Read `PROJECT-STATUS.md` before starting work.** It is the running change log, with what's done, open client questions and confirmed data. Add an entry to it whenever you ship a meaningful change. It is partly stale in places (for example, it says the gallery reads `public/images/gallery/`, but the code reads `src/assets/gallery/`), so trust the code over it.

## Commands

```powershell
npm install        # postinstall force-installs a WASI binding, see below
npm run dev        # http://localhost:4321  (.claude/launch.json "sun-industries")
npm run build      # static build to dist/
npm run preview
npm run check      # everything: types, build, then scripts/check-site.mjs on dist/ (links, headings, alt text, titles, schema, banned words)
npx cross-env NAPI_RS_FORCE_WASI=true astro check   # types only
```

`astro check` is clean (0 errors) as of 2026-12-10; keep it that way. Content collections are read when the dev server starts, so restart it after changing `content.config.ts` or any JSON file in `src/content/` (edits to `faqs.json` did not show until a restart).

`dev`, `build` and `preview` run through `cross-env NAPI_RS_FORCE_WASI=true`, and `postinstall` adds `@bruits/satteri-wasm32-wasi`. This is deliberate: Windows Application Control blocks the native Astro compiler binary on the dev machine, so the WASI bindings are forced. Don't remove it unless you've confirmed the native binary runs.

## Architecture

**Content is data, not markup.** Business facts live in Astro content collections (`src/content.config.ts`, which loads JSON files with `file()` loaders), and pages read them through `src/lib/content.ts` (never `getEntry()` directly):
- `business/business.json`: name, founder, phone, Google rating, email (`null` = not yet provided). Address and hours live per office in `offices.json` (`hours` for people, `openingHours` for schema)
- `specs/upvc.json`: the uPVC spec sheet
- `offices.json` (Nagercoil, with Nalloor as its `second`; a new showroom is coming), `products.json` (3 uPVC groups: windows, doors, mesh, each with its confirmed `types` and a one-line `typeNotes` per type (required); `id` = `/products#id` anchor and form value; drives nav, footer, home grid, products page, form), `faqs.json`, `reviews.json` (real reviews only, empty for now)
- `service-area.json` (the 3 districts they cover, read through `getServiceArea()`), `why-choose-us.json`
- `src/lib/content.ts`: `getBusiness()` (adds `yearsServing`), `getUpvcSpec()` (adds `turnaroundWeeks`), `getWhyChooseUs()`, sorted `getOffices/getProducts/getFaqs`, `getReviews()`, `splitGlass()`, `joinList()`, `pluralWeeks()`. Sections read the facts they need themselves rather than taking them as props.
- `src/lib/gallery.ts`: `getGalleryPhoto(filename)` (fails the build if missing), `galleryGroups()` (Our Work: windows, doors), `orderedGalleryPhotos()` (work photos only; `workshop-*` files are left out of the gallery).
- `src/lib/phone.ts`: `telHref()`, `whatsappHref()`, `internationalDigits()`. All phone links go through these.

**Enquiry form** (`sections/EnquiryForm.astro` on `/contact#enquiry`): emails via Web3Forms when `PUBLIC_WEB3FORMS_KEY` is set (`.env.example`), otherwise or on failure opens WhatsApp with the enquiry written out. Product pages link `/contact?product=<id>#enquiry` to preselect. Old pitch URLs (`/upvc-windows`, `/get-a-quote`, …) are redirects in `astro.config.mjs`.

Derived numbers are computed, not typed in: years serving = current year minus `foundedYear`, turnaround weeks = `turnaroundDays / 7`. The home hero and About copy read the year, rate, warranty and towns from the data files, so nothing on the home page needs a hand edit when those change.

**Missing client data is left out, never invented and never shown as an empty slot** (since 2026-12-22; `OwnerSlot`, `Placeholder` and `SHOW_PLACEHOLDERS` are gone). Lay a section out so it still looks finished without the missing fact, and track the gap in `PRE-LAUNCH-PLAN.md`.

**Price calculator** (`sections/PriceEstimate.astro`, `/products#price`): the sums live in `src/lib/estimate.ts`, shared by the build and the browser, at the one starting rate in `specs/upvc.json` (`rateIncludes`, `rateExtra` say what it covers). Sizes travel on through `/contact?sizes=` or WhatsApp. Never let it promise a final price.

**Images** go through `ui/Photo.astro` (AVIF, WebP fallback), never `<Image>` directly except the logo. Rooms seen through the open doors (`src/assets/rooms/`) are 3D pictures from `scripts/rooms/`, with the 3D windows of the walk on Home (`src/scripts/joinery.ts`) and the pictures filmed from the same models (`src/assets/models/`, made by `scripts/pictures.mjs`, shown with `ui/TypePicture` and `ui/PageHeader`) the only non-photos allowed. Never pass a model off as a photo of their work. Gallery photos are in `src/assets/gallery/` with descriptive kebab-case names (`upvc-french-doors-white.jpg`), read through `src/lib/gallery.ts`. Dropping a file there adds it to the gallery, but the build fails until you add its alt text to the `ALT` map in `gallery.ts`. Use JPEG, not PNG (PNGs were 2-3 MB each). A file name containing `window` goes under Windows on Our Work, the rest under Doors. Gallery tiles are even 4:5 photos with the alt text as a caption; `ORDER` in `gallery.ts` sets the order. Only the client's own real uPVC photos: no renders, AI images or wooden doors.

**SEO:** `site` in `astro.config.mjs` (or `SITE_URL` env) drives canonicals, `sitemap.xml`, `robots.txt`, `llms.txt` and schema and is the client's domain, https://sunindustriess.in (two s). `BaseLayout` props: `title` (page part, " | Sun Industries" is added), `description`, `breadcrumb` (inner pages: visible trail + BreadcrumbList), `schema` (extra JSON-LD), `noindex`. Sitewide business JSON-LD is built in `src/lib/schema.ts` from the content files and only includes facts the client has given. FAQ answers in `faqs.json` use `{tokens}` (`{rate}`, `{turnaround}`, `{offices}`...) filled from the spec and business files; an unknown token fails the build. The share picture is `public/share.jpg`, made by `node scripts/share-card.mjs`. Launch plan: free Cloudflare Pages by hand upload, steps in `HANDOVER.md`; `public/_headers` and `public/_redirects` are for Cloudflare (old WordPress shop links go to our pages, pages.dev copies are noindex). `public/.htaccess` holds 301s, security headers, an https redirect to switch on at launch, caching and compression for Apache hosts. Pending client items and open decisions are tracked in `PRE-LAUNCH-PLAN.md`.

**Layout and site-wide behaviour** (`layouts/BaseLayout.astro`, the single layout) mounts:
- `layout/MobileActionBar`: Call, WhatsApp and "Book a free site measurement" fixed to the bottom below 1024px. It hides while an element with `data-hero-actions` is on screen; the footer's last row has bottom padding so the bar never covers it.

**Home page** (`pages/index.astro`), in order: `HomeHero` (the painted wall with H1, Visit and Call in `data-hero-actions`, and `ui/Wall`), `Planner` (`#plan`, size a window and open it; live 3D from `src/scripts/studio.ts`; every type needs an entry in `lib/planner.ts`, `src/scripts/joinery.ts` and `scripts/pictures.mjs`), `WhoWeAre`, `VisitBlock` (`#visit`, also on About, Our work and Reviews), `FrameSpec` (rows light their part of the drawing through `data-row`/`data-part`; `withTerms` on /products#specs), `HowToOrder` (steps beside `EnquiryForm variant="quick"`). Inner pages open with `ui/PageHeader` (same wall, `pieces` beside the title). The doors and windows in the wall are cut from gallery photos by `scripts/cut-outs.mjs` into `src/assets/wall/`, listed in `lib/wall.ts`. The header shows the full nav and products menu from 1280px; `ui/TypeDrawing` needs a drawing for every type in `products.json`, or the build fails.

**Styling ("The wall", see DESIGN.md):** tokens are Tailwind v4 `@theme` values in `src/styles/global.css`. `wall`/`skirting`/`floor` (utility `.wall`) for page openings and the planner, white ground below, `mist` panels, `brand` blue for the main action, `brand-deep` for links and the one visit block, `leaf` green for small accents only (green buttons belong to WhatsApp), `ink` navy text and footer. All from the client's logo (2026-12-23). One font family, Mona Sans cut down and named "Sun Sans", self-hosted in `public/fonts/` (headings weight 500). The home page is a scroll walk in 3D (`src/scripts/showroom.ts`, stops in `sections/HomeHero.astro`); add `?walk=force` to see it without a graphics card, and check the plain version too (reduced motion). Corners: `rounded-control` (8px) for controls, `rounded-surface` (4px) for photos and panels; `rounded-full` is 0, use `rounded-[50%]`. Never put a label or pill above a heading. `px-page` pads the edges and caps content at 80rem; `py-section`/`pt-section`/`pb-section` set the rhythm; `link` is a standalone text link. Motion is one idea: real doors and windows open (`ui/WallPiece`, `Planner`), on tap, or as you walk past them on the home page. No scroll reveals, word animations, loops, sliders to play with or a second style: Rasik called the old photo reveal generic (2026-12-28).

**Phone and WhatsApp links:** use `telHref()` and `whatsappHref()` from `src/lib/phone.ts`, which strip non-digits and leading zeros and prefix `91`. Pass the stored display number (`094439 09071`), never a pre-formatted one. Calls use `phone`, WhatsApp uses `whatsapp` in `business.json`.

## Rules

- **No em dashes** anywhere in site copy or content JSON. Use commas, colons, periods or parentheses.
- **"Since 2006" is only the year the company started.** Never write that it has made uPVC, mesh or anything else since then. Whenever the ₹330 rate leads to a total, say what it covers is not confirmed yet.
- **Never invent business facts** (towns, specs, prices, captions, reviews). Leave the fact out and add the question to `PRE-LAUNCH-PLAN.md`. Locations are the Nagercoil workshop and Nalloor. The client asked on 2026-12-23 not to show Salem and Hosur; the service area is Kanyakumari, Tirunelveli and Thoothukudi districts (client, 2026-12-28); publish no other town unless the client confirms it.
- Out of scope unless the user asks: SEO meta/schema, the Tamil toggle, deploy config, and new motion or animation. (`AEO-GEO-INPUTS.md` lists what's needed from the client before SEO work.) Hosting is decided: Cloudflare Pages, free, no backend (`HANDOVER.md`).
- Verify UI changes in the browser at mobile (375), tablet (768) and desktop widths.

## Skills to use

| Task | Skill |
|---|---|
| Any UI build, restyle or polish | `frontend-design-deslop`, `no-ai-design-slop`, `impeccable` (keep the existing art direction and tokens) |
| UI or UX review, edge states, flows | `web-design-guidelines`, `ux-flow-decision-reviewer`, `accessibility` |
| Copy, microcopy, CTAs | `copywriting`, `ux-writing`, `humanizer` (no em dashes, no invented claims) |
| Quality, performance, Lighthouse | `web-quality-audit`, `webapp-testing` |
| SEO / AEO, once unblocked | `seo`, `local-seo-optimizer`, `schema`, `ai-seo`, `seo-audit` |
| Conversion on quote/contact pages | `cro` |
| Scroll or motion work (only doors and windows opening, see DESIGN.md; ask before adding more) | `gsap-framer-scroll-animation`, `gsap-performance` only if moving to GSAP |
| Figma to code (typography spec came from Figma) | `figma:figma-design-to-code` |
| Client proposals and scope documents | `proposal-writer`, `case-study-and-pitch-writer` |
| Code review before commits | `code-review`, `simplify` |
