---
name: Sun Industries
description: uPVC windows, doors and mosquito mesh, fitted in a painted house wall that opens onto the rooms of a home.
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
  wall: "#b4d8dd"
  skirting: "#6fa5b0"
  floor: "#d5dbe0"
  rule: "#c1cad9"
  muted: "#4a5469"
  steel: "#8792a6"
typography:
  display: { fontFamily: "Anek, sans-serif", fontSize: "4.25rem", fontWeight: 700, lineHeight: 0.98, letterSpacing: "-0.015em" }
  page-title: { fontFamily: "Anek, sans-serif", fontSize: "4rem", fontWeight: 700, lineHeight: 1 }
  visit-title: { fontFamily: "Anek, sans-serif", fontSize: "3.25rem", fontWeight: 700, lineHeight: 1.08 }
  page-title-phone: { fontFamily: "Anek, sans-serif", fontSize: "2.375rem", fontWeight: 700, lineHeight: 1 }
  headline: { fontFamily: "Anek, sans-serif", fontSize: "2.75rem", fontWeight: 700, lineHeight: 1.08 }
  headline-phone: { fontFamily: "Anek, sans-serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1.08 }
  title: { fontFamily: "Anek, sans-serif", fontSize: "1.625rem", fontWeight: 700, lineHeight: 1.08 }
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

## Direction: "The wall" (2026-12-28)

The client's best photos show white uPVC in houses painted sky blue, so every page opens on that wall. Their real doors and windows, cut from the photos, are fitted in it, and they open onto rooms of a home: a hall, an entrance, a kitchen, a bedroom, a dining room. One fact about the company is painted on each room's wall, so there is a reason to open the next one. Below, a visitor sizes a window of their own on the same wall. Nothing here could belong to another company.

Replaces "The open workshop" (2026-12-22), which Rasik found generic, its photo reveal included. The site still has three jobs, in this order:

1. **Build trust.** Show the real workshop, real work and facts a visitor can check.
2. **Show they can go there and order.** Address, hours, directions and what to bring, as the strongest block on the page.
3. **Say who Sun Industries is.** The founder, the year, what they make, that they are the maker.

If a section does none of these, it does not belong. Real photographs do the persuading; layout stays plain around them.

## Colour

Blue and green come from the client's logo (received 2026-12-23), which has a bright and a shaded version of each.

- `wall`, `skirting` and `floor` open every page and carry the size planner, nowhere else. Below them the ground is white. `mist` for quiet panels. `ink`, a near-black navy, for text, the top bar and the footer.
- `brand` (bright blue): the main action only, always with white text.
- `brand-deep` (shaded blue): links, step numbers, titles painted on the wall, and **one** full block per page, the visit signboard. The main button on it is white.
- `leaf` (bright green): small accents only: current tab, the "after you order" bar, the steel in the drawing. Never text (2:1 on white) and never a button, because it is nearly WhatsApp's green. `leaf-deep` when a green must be read.
- `whatsapp` green: WhatsApp buttons only.

## Logo

`src/assets/Logos/logo.svg` on white; `logo-light.svg` (white letters, same green) on navy, because the blue disappears there. Traced from the client's JPG. 40px tall in the header and footer, the same height as the header button. Always beside the full name, never recoloured another way. Icons: `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`; `public/logo.png` is the one Google reads.

## Type

Headings: Anek Latin, from the Indian foundry Ek Type (SIL OFL), pinned to one wide bold cut and cut down to 12 KB (`anek-latin-heading.woff2`; a character outside basic Latin, ₹ and the common marks falls back). Everything else: Sofia Sans. Stand-in faces in `global.css` scale Roboto and Arial to the same widths so nothing jumps while it loads; if the font changes, measure them again. Headings 700, sentence case. No capitals labels, no small label above a heading. Facts are a grey label over a bold value.

## Layout

- `px-page` caps content at 80rem; photos and colour may run full width.
- `py-section` / `pb-section` / `pt-section` for vertical rhythm. Two white sections in a row share one gap.
- Neighbouring sections never use the same composition.

## Photographs

- Only the client's own real photos. No renders, AI images or stock, and no wooden doors. One exception, which Rasik asked for on 2026-12-29: the rooms behind the doors (`src/assets/rooms/`) are 3D pictures, made by `scripts/rooms/` to the shape of each opening. Never show a drawn door or window as our work, never use the rooms as photos of a customer's home, and keep the line on Our Work that says they are drawn.
- Cut-outs (`src/assets/wall/`, made by `scripts/cut-outs.mjs`) only straighten the camera's angle and colour. Never retouch or redraw them.
- Each photo appears once on the home page. No photo of something (mosquito mesh)? Text only: no empty box, no drawing in its place.
- Captions describe what is visible, nothing more.

## Components

- `ui/Wall`: the row of fitted pieces, tops on one lintel line, doors on the floor, scrolls sideways. `ui/WallPiece`: one piece; tap and its leaves swing on their true hinge side. Pieces, their scale and their room: `lib/wall.ts`. The facts on the room walls come from the content files, in `WallPiece`.
- `HomeHero`: the wall, the title painted on it, one line, Visit and Call.
- `Planner` (home): pick a type, drag width and height, see it to scale, tap to open onto the hall (it stays put while the opening changes size), get a rough "From about" price, send it on WhatsApp. How each type moves is in `lib/planner.ts`; a type in `products.json` without an entry fails the build. Several sizes at once stay in `PriceEstimate`.
- `ui/PageHeader`: the same wall for inner pages, with `pieces` beside the title from 768px.
- `VisitBlock`: a blue signboard with a painted white line, in front of the full-width workshop photo; both places and what to bring.
- `Header`: ink bar (where, hours, phone; scrolls away), then the sticky row. The products menu shows every type with `ui/TypeDrawing`. A tab's bar is ink on hover, green on the current page.
- `WhoWeAre`: the founder and checkable facts beside a house we fitted.
- `PriceEstimate` (Products): white panel on `mist`, one row per size, the total as the only large number, always "About". Types on Products are a drawing, a name and one line on how it opens.
- `GalleryGrid`: photo viewer ends in "Ask for one like this" (WhatsApp, with the photo's link).
- `FaqAccordion`: phone and WhatsApp sit under the title for anything not answered.
- `ui/FrameDiagram` must stay true to how a casement goes together (rules at the top of the file). `HowToOrder` groups steps as before the order (free) and after it (about 1 week). `EnquiryForm` uses tap choices, not dropdowns.
- `VisitBlock` is also on About, Our work and Reviews. Also `GalleryGrid` (Our work only), `FrameSpec` (`withTerms` on Products), `HowToOrder` (steps beside the short form).
- `Button`: `primary` (main), `ink` (header only), `outline`, `whatsapp`, `white` and `on-blue` (on the visit block). 8px corners, 48px tall, never wraps.
- `link` utility for a text link that stands on its own.

## Motion: they open

Doors and windows move the way they do in a house, and nothing else moves. One piece per page swings open by itself as the page opens (1.7s, once); the rest open when tapped and stir on hover. In the planner each type slides, swings or tilts as it really does. Transform and opacity only, no library, works without JavaScript up to the tap, still under reduced motion.

## Never

Photos that wipe, unveil or fade in on scroll, words that rise one by one, looping, parallax or scroll-linked animation, film bands, loaders, stat strips, icon cards, pills, a "to be provided" label, sample reviews, a form as the first thing a visitor meets.
