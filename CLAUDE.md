# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing site for **Sun Industries** (Tamil Nadu, offices in Nagercoil, Salem and Hosur): **uPVC windows, uPVC doors and mosquito mesh only**. Rasik confirmed on 2026-12-08 that they do not do steel windows/doors, cutting, pipe clamps or printing, even though the quotation and the pitch site mentioned them; never add those back. The contracted scope is **Plan 1: 6 pages** (Home, About, Products & Services, Our Work, Reviews & Questions, Contact), no client editing, no backend. Astro 7 + Tailwind CSS 4, static output. It began as a client pitch (deployed at https://sun-industries.vercel.app) and the client has since approved it. GitHub: `rasiksworks/Sun---Industries` (`main`).

**Read `PROJECT-STATUS.md` before starting work.** It is the running change log, with what's done, open client questions and confirmed data. Add an entry to it whenever you ship a meaningful change. It is partly stale in places (for example, it says the gallery reads `public/images/gallery/`, but the code reads `src/assets/gallery/`), so trust the code over it.

## Commands

```powershell
npm install        # postinstall force-installs a WASI binding, see below
npm run dev        # http://localhost:4321  (.claude/launch.json "sun-industries")
npm run build      # static build to dist/
npm run preview
npx cross-env NAPI_RS_FORCE_WASI=true astro check   # type-check (the only automated check, there are no tests or linter)
```

`astro check` is clean (0 errors) as of 2026-12-10; keep it that way. Content collections are read when the dev server starts, so restart it after changing `content.config.ts` or any JSON file in `src/content/` (edits to `faqs.json` did not show until a restart).

`dev`, `build` and `preview` run through `cross-env NAPI_RS_FORCE_WASI=true`, and `postinstall` adds `@bruits/satteri-wasm32-wasi`. This is deliberate: Windows Application Control blocks the native Astro compiler binary on the dev machine, so the WASI bindings are forced. Don't remove it unless you've confirmed the native binary runs.

## Architecture

**Content is data, not markup.** Business facts live in Astro content collections (`src/content.config.ts`, which loads JSON files with `file()` loaders), and pages read them through `src/lib/content.ts` (never `getEntry()` directly):
- `business/business.json`: name, founder, phone, Google rating, address, email, hours (`null` = not yet provided)
- `specs/upvc.json`: the uPVC spec sheet
- `offices.json` (3 offices), `products.json` (3 uPVC groups: windows, doors, mesh, each with its confirmed `types`; `id` = `/products#id` anchor and form value; drives nav, footer, home grid, products page, form), `faqs.json`, `reviews.json` (`demo: true` = invented pitch testimonials, shown only while `SHOW_PLACEHOLDERS`)
- `service-area.json`, `why-choose-us.json`
- `src/lib/content.ts`: `getBusiness()` (adds `yearsServing`), `getUpvcSpec()` (adds `turnaroundWeeks`), `getWhyChooseUs()`, sorted `getOffices/getProducts/getFaqs`, `getReviews()`, `getProductTypeCount()`, `joinCities()`, `pluralWeeks()`. Sections that only show spec or business facts read them themselves (`RateStrip`, `HowItWorksSteps`, `ProcessSteps`, `HomeLanding`, `ReviewsCarousel`) rather than taking them as props.
- `src/lib/gallery.ts`: `getGalleryImage(filename)` (fails the build if missing), `galleryPhotos`, `orderedGalleryPhotos()`.
- `src/lib/phone.ts`: `telHref()`, `whatsappHref()`, `internationalDigits()`. All phone links go through these.

**Enquiry form** (`sections/EnquiryForm.astro` on `/contact#enquiry`): emails via Web3Forms when `PUBLIC_WEB3FORMS_KEY` is set (`.env.example`), otherwise or on failure opens WhatsApp with the enquiry written out. Product pages link `/contact?product=<id>#enquiry` to preselect. Old pitch URLs (`/upvc-windows`, `/get-a-quote`, …) are redirects in `astro.config.mjs`.

Derived numbers are computed, not typed in: years serving = current year minus `foundedYear`, turnaround weeks = `turnaroundDays / 7`. Some copy in `index.astro` still hardcodes the count (the hero title says "20 years", the About body says "over twenty years"), so keep those in sync when touching them.

**Missing client data is rendered visibly, never invented.** There are two components for it:
- `ui/OwnerSlot.astro`: dashed "X: to be provided" box (or `variant="overlay"` underline for text on photos, `align="top"`). Used for absent data: address, email, map, photos, laser specs.
- `ui/Placeholder.astro`: dotted-underline inline value meaning "needs confirmation". It's gated by `SHOW_PLACEHOLDERS` in `src/lib/flags.ts` (the same file has `SHOW_LOADER` for the Sun loading screen).
Setting `SHOW_PLACEHOLDERS` to `false` for launch hides both, plus the demo reviews. `OwnerSlot` also has `variant="inline"` for lists.

**Images** go through `astro:assets`. Gallery photos are in `src/assets/gallery/` with descriptive kebab-case names (`upvc-french-doors-white.jpg`), read through `src/lib/gallery.ts`. Dropping a file there adds it to the gallery, but the build fails until you add its alt text to the `ALT` map in `gallery.ts`. Use JPEG, not PNG (PNGs were 2-3 MB each). The first gallery photo is a 2x2 featured tile, the rest are even 4:5 rows; `PINNED` in `gallery.ts` picks the lead photos. The hero/share photo is in `src/assets/site/` (it is not real work, so it stays out of the gallery); logos are in `src/assets/Logos/`.

**SEO:** `site` in `astro.config.mjs` (or `SITE_URL` env) drives canonicals, `sitemap.xml`, `robots.txt`, `llms.txt` and schema; the build warns while it still points at the Vercel preview. `BaseLayout` props: `title` (page part, " | Sun Industries" is added), `description`, `breadcrumb` (inner pages: visible trail + BreadcrumbList), `schema` (extra JSON-LD), `noindex`. Sitewide business JSON-LD is built in `src/lib/schema.ts` from the content files and only includes facts the client has given. FAQ answers in `faqs.json` use `{tokens}` (`{rate}`, `{turnaround}`, `{offices}`...) filled from the spec and business files; an unknown token fails the build. `public/.htaccess` holds 301s, caching and compression for Apache hosts. Pending client items and open decisions are tracked in `PRE-LAUNCH-PLAN.md`.

**Layout and site-wide behaviour** (`layouts/BaseLayout.astro`, the single layout) mounts:
- `layout/SunLoader`: full-screen intro, plays once per session (`sessionStorage`), waits for `load` and fonts, 20 s safety timeout. It has its own hardcoded palette, separate from the theme tokens.
- `layout/SmoothScroll`: Lenis. Horizontal scrollers need `data-lenis-prevent-horizontal` (not `data-lenis-prevent`) or vertical scrolling over them breaks.
- `layout/RadialButtons`: one pointer listener that sets `--rx/--ry` on any `.btn-radial`, which drives the hover fill of `ui/Button.astro`, `WhatsAppButton` and similar.
- `layout/ScrollTextHighlight`: wraps every `h1`/`h2` word in `.stx-word` and lights the words up on scroll. Add `data-stx-skip` to opt a heading out.

**Interaction components with touch handling:** `ui/TiltCard.astro` tilts on mouse and toggles `.is-touched` on tap. Children must flip colour with `group-hover:… group-[.is-touched]:…` so mobile stays readable (this was a fixed bug, keep both variants). The home testimonial carousel auto-adds `.is-touched` to the centred card on touch devices.

**Styling:** all colours and fonts are Tailwind v4 `@theme` tokens in `src/styles/global.css` (`ink`, `surface`, `page`, `haze`, `muted`, `sun`, `sun-deep`, `sun-text`, `whatsapp`, and the fonts Archivo `sans`, DM Sans `body`, Space Grotesk `display`, only these three fonts are loaded). Corners are square (radius tokens are 0). Don't use raw hex or default Tailwind colours. See `COLOR-SYSTEM.md` and `TYPOGRAPHY-SYSTEM.md` (the type scale is from Figma). Brand colours are still placeholders until the client fills in `BRAND-COLORS-TEMPLATE.md`. Sections use the `px-page` utility (defined in global.css) for edge padding, with no `max-w` centring wrapper. That's intentional. Open sections with `ui/SectionHeading` (pill + heading; `as="h1"` for page titles) instead of hand-writing the pair.

**Phone and WhatsApp links:** `ui/TelLink` and `ui/WhatsAppButton` (a `Button` variant) use `src/lib/phone.ts`, which strips non-digits and leading zeros and prefixes `91`. Pass the stored display number (`094439 09071`), never a pre-formatted one.

## Rules

- **No em dashes** anywhere in site copy or content JSON. Use commas, colons, periods or parentheses.
- **Never invent business facts** (towns, specs, prices, captions, reviews). Use `OwnerSlot`/`Placeholder` and add the question to `PROJECT-STATUS.md`. Locations are the 3 office towns (Nagercoil, Salem, Hosur) only; publish no other town unless the client confirms it. The homepage testimonials are known demo placeholders and must be replaced or removed before launch.
- Out of scope unless the user asks: SEO meta/schema, the Tamil toggle, deploy config, and new motion or animation. (`AEO-GEO-INPUTS.md` lists what's needed from the client before SEO work.) The backend, hosting and storage choices are on hold until the client picks a quotation option.
- Verify UI changes in the browser at mobile (375), tablet (768) and desktop widths. Lenis can make scroll screenshots stale, so check computed geometry instead.

## Skills to use

| Task | Skill |
|---|---|
| Any UI build, restyle or polish | `frontend-design-deslop`, `no-ai-design-slop`, `impeccable` (keep the existing art direction and tokens) |
| UI or UX review, edge states, flows | `web-design-guidelines`, `ux-flow-decision-reviewer`, `accessibility` |
| Copy, microcopy, CTAs | `copywriting`, `ux-writing`, `humanizer` (no em dashes, no invented claims) |
| Quality, performance, Lighthouse | `web-quality-audit`, `webapp-testing` |
| SEO / AEO, once unblocked | `seo`, `local-seo-optimizer`, `schema`, `ai-seo`, `seo-audit` |
| Conversion on quote/contact pages | `cro` |
| Scroll or motion work (Lenis, reveal, tilt) | `gsap-framer-scroll-animation`, `gsap-performance` only if moving to GSAP |
| Figma to code (typography spec came from Figma) | `figma:figma-design-to-code` |
| Client proposals and scope documents | `proposal-writer`, `case-study-and-pitch-writer` |
| Code review before commits | `code-review`, `simplify` |
