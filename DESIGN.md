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
  wall: "#0a35a6"
  skirting: "#062680"
  floor: "#dfe5ef"
  rule: "#c1cad9"
  muted: "#4a5469"
  steel: "#8792a6"
typography:
  display: { fontFamily: "Sun Sans, sans-serif", fontSize: "4.25rem", fontWeight: 500, lineHeight: 0.98, letterSpacing: "-0.045em" }
  page-title: { fontFamily: "Sun Sans, sans-serif", fontSize: "4rem", fontWeight: 500, lineHeight: 1 }
  visit-title: { fontFamily: "Sun Sans, sans-serif", fontSize: "3.25rem", fontWeight: 500, lineHeight: 1.08 }
  page-title-phone: { fontFamily: "Sun Sans, sans-serif", fontSize: "2.375rem", fontWeight: 700, lineHeight: 1 }
  headline: { fontFamily: "Sun Sans, sans-serif", fontSize: "2.75rem", fontWeight: 500, lineHeight: 1.08 }
  headline-phone: { fontFamily: "Sun Sans, sans-serif", fontSize: "2rem", fontWeight: 500, lineHeight: 1.08 }
  title: { fontFamily: "Sun Sans, sans-serif", fontSize: "1.625rem", fontWeight: 500, lineHeight: 1.08 }
  statement: { fontFamily: "Sun Sans, sans-serif", fontSize: "1.625rem", fontWeight: 400, lineHeight: 1.375 }
  body: { fontFamily: "Sun Sans, sans-serif", fontSize: "1.0625rem", fontWeight: 400, lineHeight: 1.6 }
  button: { fontFamily: "Sun Sans, sans-serif", fontSize: "0.9375rem", fontWeight: 700 }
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

Every page opens on a wall painted the deep blue of the client's logo, so their white uPVC stands out (sky blue until 2026-12-29; Rasik wanted more impact). Their real doors and windows, cut from the photos, are fitted in it, and they open onto rooms of a home: a hall, an entrance, a kitchen, a bedroom, a dining room. One fact about the company is painted on each room's wall, so there is a reason to open the next one. Below, a visitor sizes a window of their own on the same wall. Nothing here could belong to another company.

Replaces "The open workshop" (2026-12-22), which Rasik found generic, its photo reveal included. The site still has three jobs, in this order:

1. **Build trust.** Show the real workshop, real work and facts a visitor can check.
2. **Show they can go there and order.** Address, hours, directions and what to bring, as the strongest block on the page.
3. **Say who Sun Industries is.** The founder, the year, what they make, that they are the maker.

If a section does none of these, it does not belong. Real photographs do the persuading; layout stays plain around them.

## Colour

Blue and green come from the client's logo (received 2026-12-23), which has a bright and a shaded version of each.

- `wall`, `skirting` and `floor` open every page and carry the size planner, nowhere else. Text on the wall is white, the main button on it is white and the second is outlined in white. `wall-edge` is the same wall where the lamp hardly reaches, around the 3D pictures at the top of inner pages. The home wall and Our Work have light falling on them (`sunlit`). Below them the ground is white. `mist` for quiet panels. `ink`, a near-black navy, for text, the top bar and the footer.
- `brand` (bright blue): the main action only, always with white text.
- `brand-deep` (shaded blue): links, step numbers, and **one** full block per page, the visit signboard. The main button on it is white.
- `leaf` (bright green): small accents only: current tab, the "after you order" bar, the steel in the drawing. Never text (2:1 on white) and never a button, because it is nearly WhatsApp's green. `leaf-deep` when a green must be read.
- `whatsapp` green: WhatsApp buttons only.

## Logo

`src/assets/Logos/logo.svg` on white; `logo-light.svg` (white letters, same green) on navy, because the blue disappears there. Traced from the client's JPG. 40px tall in the header and footer, the same height as the header button. Always beside the full name, never recoloured another way. Icons: `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`; `public/logo.png` is the one Google reads.

## Type

One family for everything: Mona Sans (SIL OFL), chosen on 2026-12-29 against Archivo, Manrope, Urbanist, Outfit, Inter Tight, Space Grotesk and Zalando Sans on the real headline. Three weights, 13 KB each, cut down to the characters the site uses and named "Sun Sans" (`public/fonts/sun-sans-*.woff2`; a character outside basic Latin, ₹ and the common marks falls back, so cut them again if one is needed). Headings are medium (500) and tight (-0.035em; page titles -0.045em), sentence case; body regular; bold for actions, labels and facts. Stand-in faces in `global.css` scale Roboto and Arial to the same widths so nothing jumps while it loads; if the font changes, measure them again. No capitals labels, no small label above a heading. Facts are a grey label over a bold value.

## Layout

- `px-page` caps content at 80rem; photos and colour may run full width.
- `py-section` / `pb-section` / `pt-section` for vertical rhythm. Two white sections in a row share one gap.
- Neighbouring sections never use the same composition.

## Photographs

- Only the client's own real photos. No renders, AI images or stock, and no wooden doors. One exception, which Rasik asked for on 2026-12-29: the rooms behind the doors (`src/assets/rooms/`) are 3D pictures, made by `scripts/rooms/` to the shape of each opening. Never show a drawn door or window as our work, never use the rooms as photos of a customer's home, and keep the line on Our Work that says they are drawn. Second exception, same day: the 3D door and window models in the walk on Home, nowhere else.
- **3D models** (Rasik, 2026-12-29: the rest of the site must match the walk). Every type in `products.json` is a 3D model on the same blue wall in the same light: small pictures (`ui/TypePicture`) in the menu, form, planner and Products, one wide picture at the top of inner pages, and one live in the planner. Real work is still shown in real photos, and any page that mixes the two says which is which and links to the photos. No line icons for products.
- Cut-outs (`src/assets/wall/`, made by `scripts/cut-outs.mjs`) only straighten the camera's angle and colour. Never retouch or redraw them.
- Each photo appears once on the home page. No photo of something (mosquito mesh)? Text only: no empty box, no drawing in its place.
- Captions describe what is visible, nothing more.

## Components

- `ui/Wall`: the row of fitted pieces, tops on one lintel line, doors on the floor. From 1024px the doors are sized so all of them fit, edge to edge with the page, and nothing scrolls; below that the row runs off the screen edge and a swipe lands on the next piece. Never let the row slide under a text column: it cuts a door in half in the middle of the page. `ui/WallPiece`: one piece; tap and its leaves swing on their true hinge side. Pieces, their scale and their room: `lib/wall.ts`. The facts on the room walls come from the content files, in `WallPiece`.
- `HomeHero`: the wall, the title painted on it, one line with Visit and Call to its right (below it on small screens), then the whole row. Our Work opens the same way.
- `Planner` (home): one block. The live 3D window on the blue wall, pictures of every type under it, and a panel with name, width, height, a rough "From about" price and WhatsApp. On a phone the window stays in view while you change it. Each type keeps one scale (`planBox` in `lib/planner.ts`), so wider looks wider. It draws only while something changes; without WebGL the still picture of the type stands there. A type in `products.json` needs an entry in `lib/planner.ts`, in `TYPES` in `scripts/joinery.ts` and in `scripts/pictures.mjs`. Several sizes at once stay in `PriceEstimate`.
- `ui/PageHeader`: the lit blue wall with the title and one 3D `picture`: beside it from 1024px, below it on phones and tablets. Our Work opens on `ui/Wall` instead, with the client's real doors cut out of photos. Breadcrumbs lie on the wall, so a page opening leaves room for them.
- `VisitBlock`: a blue signboard with a painted white line, in front of the full-width workshop photo; both places and what to bring.
- `Header`: ink bar (where, hours, phone; scrolls away), then the sticky row. The products menu shows every type with `ui/TypePicture`. A tab's bar is ink on hover, green on the current page.
- `WhoWeAre`: the founder and checkable facts beside a house we fitted.
- `PriceEstimate` (Products): white panel on `mist`, one row per size, the total as the only large number, always "About". Types on Products are a drawing, a name and one line on how it opens.
- `GalleryGrid`: photo viewer ends in "Ask for one like this" (WhatsApp, with the photo's link).
- `FaqAccordion`: phone and WhatsApp sit under the title for anything not answered.
- `ui/FrameDiagram` must stay true to how a casement goes together (rules at the top of the file). `HowToOrder` groups steps as before the order (free) and after it (about 1 week). `EnquiryForm` uses tap choices, not dropdowns.
- `VisitBlock` is also on About, Our work and Reviews. Also `GalleryGrid` (Our work only), `FrameSpec` (`withTerms` on Products), `HowToOrder` (steps beside the short form).
- `Button`: `primary` (main), `ink` (header only), `outline`, `whatsapp`, `white` and `on-blue` (on the visit block). 8px corners, 48px tall, never wraps.
- `link` utility for a text link that stands on its own.

## The walk: home opens through our doors

Asked for by Rasik on 2026-12-29, after two references: akrich-savary-avocats.com (scrolling opens a door that fills the screen and takes you in) and frantz-lamothe.com (a round gallery: curved plaster, a lamp over each piece, a polished floor, a camera with weight). A version where visitors dragged a sun across the wall was rejected as a gimmick. No gadgets: the visitor only scrolls.

- You stand in front of the French doors on the blue wall, title on the left, ways to reach us on the right (above and below on a phone). Scrolling opens them and walks you into a round showroom. **The product leads:** the camera goes up to one window at a time until it fills about three quarters of the screen, the plaster turns to the brand blue so the white uPVC stands out, and the window opens the way that kind opens (casement swings, sliding slides, louvres tilt, handles turn). Name, what it does and one fact stand beside it. Behind the stained glass door stands the next section, the planner: you see it in the doorway, walk through, and it is the page (Rasik's idea, 2026-12-29). Never end the walk on blank white.
- `src/scripts/showroom.ts` draws it (hand-written WebGL2, no library, units in metres); the doors and windows are built in `src/scripts/joinery.ts`; stops and words are in `sections/HomeHero.astro`, facts from the content files. After changing the French doors or their light, run `node scripts/walk-poster.mjs` (the still shown while the walk loads). `src/scripts/studio.ts` hangs one piece on the wall with the same shaders (`gl.ts` is what the two share). After changing a model, the shaders or the light, run `node scripts/pictures.mjs` too: it films every picture in `src/assets/models/`.
- No photos on the showroom wall, only windows and doors (Rasik, 2026-12-29). They are 3D models of what the client makes, most of them copied from the gallery photos; the line at the bottom says so and links to the real photos. Keep that line. The room is not their showroom; never call it that.
- Between windows the plaster is warm white under warm lamps; at a window it is the logo blue. The change goes through steel blue, never violet (`toBlue` in `showroom.glsl.ts`).
- **The last door opens onto the planner's window**, hanging in its own blue room, never onto a small picture of the page (text was sliced by the door frame). You walk up to it until it fills about half the screen; then the room shrinks into the planner's card and the page comes up around it. The doorway is a real hole in the 3D picture. `planBeyond` and `settle` in `showroom.ts` work the sizes out from the screen, so any shape fits. The planner draws the wide room once when asked (`copy-me`), and again when its 3D is `ready`; the real page (`[data-page]`) then takes over in exactly the same place. `rehearse` draws each step once, hidden, while the visitor stands still: without it the browser stops for up to 0.3s in the middle of the move.
- Pace (Rasik, 2026-12-29: "make it slow and smooth"): about one and a half screens of scrolling between windows, and the camera has a top walking speed (`PACE`), so a hard flick never jumps past one. The camera follows the scroll softly but the page itself scrolls normally. Nothing is drawn at rest. "Skip the walk" and the links in front of the doors jump, they never fly through the room. Slow devices draw fewer pixels.
- Plain page instead (title over the wall and a row of doors to tap): no WebGL2, no graphics card, reduced motion, data saver. The class `walk` on `<html>` tells them apart. Keep both working.

## Motion: they open

Doors and windows move the way they do in a house. On the inside pages they open when tapped and stir on hover; on Our Work one opens by itself (1.7s, once). In the planner each type slides, swings or tilts as it really does. Outside the walk: transform and opacity only, no library, still under reduced motion.

## Never

Photos that wipe, unveil or fade in on scroll, words that rise one by one, looping, parallax or scroll-linked animation outside the walk, film bands, loaders, stat strips, icon cards, pills, a "to be provided" label, sample reviews, a form as the first thing a visitor meets.
