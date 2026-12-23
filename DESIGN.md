---
name: Sun Industries
description: uPVC windows, doors and mosquito mesh, shown through the real workshop and the real work.
colors:
  brand: "#004dff"
  brand-deep: "#0032ad"
  brand-tint: "#e5edff"
  leaf: "#33cf2b"
  leaf-deep: "#007f28"
  whatsapp: "#25d366"
  ink: "#0d1730"
  page: "#ffffff"
  surface: "#ffffff"
  mist: "#f2f5fb"
  haze: "#dbe1ec"
  rule: "#c1cad9"
  muted: "#4a5469"
  steel: "#8792a6"
typography:
  display: { fontFamily: "Sofia Sans, sans-serif", fontSize: "3.75rem", fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.02em" }
  page-title: { fontFamily: "Sofia Sans, sans-serif", fontSize: "3.25rem", fontWeight: 700, lineHeight: 1.06 }
  visit-title: { fontFamily: "Sofia Sans, sans-serif", fontSize: "2.75rem", fontWeight: 700, lineHeight: 1.12 }
  page-title-phone: { fontFamily: "Sofia Sans, sans-serif", fontSize: "2.375rem", fontWeight: 700, lineHeight: 1.06 }
  headline: { fontFamily: "Sofia Sans, sans-serif", fontSize: "2.375rem", fontWeight: 700, lineHeight: 1.12 }
  headline-phone: { fontFamily: "Sofia Sans, sans-serif", fontSize: "1.875rem", fontWeight: 700, lineHeight: 1.12 }
  title: { fontFamily: "Sofia Sans, sans-serif", fontSize: "1.625rem", fontWeight: 700, lineHeight: 1.12 }
  subtitle: { fontFamily: "Sofia Sans, sans-serif", fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.12 }
  statement: { fontFamily: "Sofia Sans, sans-serif", fontSize: "1.625rem", fontWeight: 400, lineHeight: 1.375 }
  body: { fontFamily: "Sofia Sans, sans-serif", fontSize: "1.0625rem", fontWeight: 400, lineHeight: 1.6 }
  button: { fontFamily: "Sofia Sans, sans-serif", fontSize: "0.9375rem", fontWeight: 700 }
rounded:
  surface: "4px"
  control: "8px"
  circle: "50%"
spacing:
  edge: "20px"
  edge-md: "44px"
  edge-lg: "64px"
  content-max: "1280px"
  section: "64px"
  section-lg: "104px"
---

# Design System: Sun Industries

## Direction: "The open workshop" (2026-12-22)

Replaces "Fresh off the line" (2026-12-12), which Rasik found clumsy and template-like. The site has three jobs, in this order:

1. **Build trust.** Show the real workshop, real work and facts a visitor can check.
2. **Show they can go there and order.** Address, hours, directions and what to bring, as the strongest block on the page.
3. **Say who Sun Industries is.** The founder, the year, what they make, that they are the maker.

If a section does none of these, it does not belong. Real photographs do the persuading; type and layout stay plain around them.

## Colour

Blue and green come from the client's logo (received 2026-12-23), which has a bright and a shaded version of each.

- White ground. `mist` for quiet panels. `ink`, a near-black navy, for text, the top bar and the footer.
- `brand` (bright blue): the main action only, always with white text.
- `brand-deep` (shaded blue): links, step numbers, and **one** full block per page, the visit block. The main button on it is white.
- `leaf` (bright green): small accents only: current tab, main office pin, the "after you order" bar, the steel in the drawing. Never text (2:1 on white) and never a button, because it is nearly WhatsApp's green. `leaf-deep` when a green must be read.
- `whatsapp` green: WhatsApp buttons only.

## Logo

`src/assets/Logos/logo.svg` on white; `logo-light.svg` (white letters, same green) on navy, because the blue disappears there. Traced from the client's JPG. Always beside the full name, never recoloured another way. Icons: `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`; `public/logo.png` is the one Google reads.

## Type

Sofia Sans only (the condensed face is gone). Two stand-in faces in `global.css` scale Roboto and Arial to its width so nothing jumps while it loads; if the font changes, measure them again. Headings 700, sentence case. No capitals labels, no small label above a heading. Facts are a grey label over a bold value.

## Layout

- `px-page` caps content at 80rem; photos and colour may run full width.
- `py-section` / `pb-section` / `pt-section` for vertical rhythm. Two white sections in a row share one gap.
- Neighbouring sections never use the same composition.

## Photographs

- Only the client's own real photos. No renders, AI images or stock, and no wooden doors.
- Each photo appears once on the home page. No photo of something (mosquito mesh)? Text only: no empty box, no drawing in its place.
- Captions describe what is visible, nothing more.

## Components

- `HomeHero`: H1, one line, Visit and Call, then one wide workshop photo.
- `Header`: ink bar (where, hours, phone; scrolls away), then the sticky row. The products menu shows every type with `ui/TypeDrawing`. A tab's bar is ink on hover, green on the current page.
- `WhoWeAre` pairs the founder and checkable facts with `ui/OfficeMap`: all three offices, pinned to true positions. An address or map link added to `offices.json` shows up by itself.
- `PriceEstimate` (Products): white panel on `mist`, one row per size, the total as the only large number, always "About". Types on Products are a drawing, a name and one line on how it opens.
- `GalleryGrid`: photo viewer ends in "Ask for one like this" (WhatsApp, with the photo's link).
- `FaqAccordion`: phone and WhatsApp sit under the title for anything not answered.
- `ui/FrameDiagram` must stay true to how a casement goes together (rules at the top of the file). `HowToOrder` groups steps as before the order (free) and after it (about 1 week). `EnquiryForm` uses tap choices, not dropdowns.
- `Range`, `VisitBlock` (also on About and Our work), `GalleryGrid`, `FrameSpec` (`withTerms` on Products), `HowToOrder` (steps beside the short form).
- `Button`: `primary` (main), `ink` (header only), `outline`, `whatsapp`, `white` and `on-blue` (on the visit block). 8px corners, 48px tall, never wraps.
- `link` utility for a text link that stands on its own.

## Motion: the window opens

Photos sit behind white-framed glass sashes that slide aside once, like a sliding window. Two sashes on a page's opening photo (`data-panes`, 1.1s on load), one on each photo below (`data-sash`, 0.9s when it comes into view, neighbours 0.09s apart). Page titles rise word by word (`ui/RisingWords`), section titles unveil once. Buttons, facts, forms and body text never move. No library, no layout shift, nothing hidden without JavaScript, all off under reduced motion. Code: `src/styles/motion.css`, `ui/Motion.astro`.

## Never

Looping, parallax or scroll-linked animation, film bands, loaders, stat strips, icon cards, pills, a "to be provided" label, sample reviews, a form as the first thing a visitor meets.
