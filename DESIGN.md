---
name: Sun Industries
description: uPVC windows, doors and mosquito mesh for Nagercoil, Salem and Hosur, with the spec printed on like the film on a new frame.
colors:
  film: "#1d4f9a"
  film-tint: "#e6edf7"
  sun: "#f6b400"
  sun-deep: "#e0a300"
  sun-text: "#8a6300"
  whatsapp: "#25d366"
  whatsapp-deep: "#1c9e51"
  ink: "#15181a"
  page: "#f5f6f4"
  surface: "#ffffff"
  haze: "#dcdfdb"
  rule: "#c4c8c3"
  muted: "#4e5659"
  steel: "#8b9399"
typography:
  display:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline-lg:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.875rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "\"kern\", \"liga\""
  button:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
  label:
    fontFamily: "Sofia Sans Condensed, Sofia Sans, ui-sans-serif, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.08em"
  film-print:
    fontFamily: "Sofia Sans Condensed, Sofia Sans, ui-sans-serif, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    letterSpacing: "0.08em"
  figure:
    fontFamily: "Sofia Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "\"tnum\""
rounded:
  none: "0px"
  surface: "4px"
  badge: "4px"
  control: "8px"
  circle: "50%"
spacing:
  page-inline: "20px"
  page-inline-md: "44px"
  page-inline-lg: "80px"
  section: "80px"
  section-lg: "112px"
  section-inner: "64px"
  section-inner-lg: "96px"
  gutter: "40px"
  gutter-lg: "56px"
  heading-gap: "48px"
  lead-gap: "16px"
components:
  button-primary:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.sun-deep}"
    textColor: "{colors.ink}"
  button-sm:
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-outline:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  button-whatsapp:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-whatsapp-hover:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.ink}"
  button-on-film:
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-on-film-hover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.film}"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "48px"
  header:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    height: "64px"
  film-band:
    backgroundColor: "{colors.film}"
    textColor: "{colors.surface}"
    typography: "{typography.film-print}"
    height: "48px"
  film-field:
    backgroundColor: "{colors.film}"
    textColor: "{colors.surface}"
    padding: "112px 80px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.surface}"
    padding: "24px"
  photo-frame:
    backgroundColor: "{colors.haze}"
    rounded: "{rounded.surface}"
  spec-row-active:
    backgroundColor: "{colors.film-tint}"
  spec-marker:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.circle}"
    size: "28px"
  pending-tag:
    textColor: "{colors.sun-text}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
---

# Design System: Sun Industries

## Overview

**Creative North Star: "Fresh off the line"**

The site wears its spec the way a new uPVC frame wears its protective film: printed on, end to end. A uPVC-white ground, EPDM-black type and profile-grey rules make the frame; one blue film band, printed in condensed caps with the spec on repeat, makes the identity; real fitted photos and line drawings of cut profile ends make the proof. It reads as a fabricator's sheet, not a showroom.

Density is moderate and phone-first. Each section carries one idea: a big plain heading in heavy Sofia Sans, one lead line under it, then facts set as ruled lists, tables and label-over-value pairs. Nothing floats. A block starts at a 2px ink rule and its parts are divided by 1px grey rules. The look sits between too premium and too cheap: honest materials, exact numbers, no gloss, no gradients, no glass.

Motion is one moment. The film band is laid across the page once, left to right, when the page loads; after that the page holds still and nothing animates on scroll. Hover is quiet: a colour shift, a 3% photo zoom inside its frame, and a spec row lighting its part in the section drawing. Rejected outright: the category page of a full-bleed interior photo, a slogan and three icon cards; labels or eyebrows above headings; loaders, reveals and scroll tricks.

**Key Characteristics:**
- uPVC-white ground (#f5f6f4) with clean white faces (#ffffff) and 1px profile-grey rules.
- One committed film-blue field: the film band, the order steps, the footer.
- Sun yellow only on the logo, the primary action and the steel in the drawings.
- Sofia Sans at weight 800 for headings; Sofia Sans Condensed caps for anything "printed on the frame".
- Welded corners: 8px on controls, 4px on surfaces, 0 everywhere else.
- Flat: depth from white faces and rules, never from card shadows.
- One primary action, worded the same everywhere: "Book a free site measurement".

## Colors

A cool, near-neutral workshop palette with one committed blue and one sparing yellow.

### Primary
- **Film Blue** (#1d4f9a): the protective-film colour and the one committed field. Fills the film band, the order-steps section and the footer, and is the browser theme colour. Elsewhere it is only a line or a word: text links, the 2px focus ring, text selection, the current-page underline in the nav, hover text, the caret. White on it measures 7.96:1.
- **Film Tint** (#e6edf7): a pale wash of the film. Used only as the hover and focus background of a spec row and of the products dropdown items.

### Secondary
- **Sun Yellow** (#f6b400): the logo's yellow. Fills the primary action and the steel reinforcement in the section drawing and the profile-end plate. Ink on it measures 9.72:1.
- **Sun Deep** (#e0a300): hover state of the primary action only.
- **Sun Text** (#8a6300): the yellow family dark enough for text on white (5.43:1). Strokes the steel in the drawings, and marks pending content (sample-review tag, dotted placeholder underline) while placeholders are switched on; those markers disappear at launch.

### Tertiary
- **WhatsApp Green** (#25d366) and **WhatsApp Deep** (#1c9e51): the channel's own colour, used only on WhatsApp controls and on the success state of the enquiry form (green at 10% fill, deep green at 40% border).

### Neutral
- **EPDM Ink** (#15181a): all headings and body text, the 2px block-start rule, outline-button borders, spec-number discs, gaskets and outlines in the drawings, the lightbox ground (95%).
- **uPVC White** (#f5f6f4): the page ground, and the ground of the drawing panel and pending slots.
- **Clean Face** (#ffffff): header, form panels, the profile-end plate, and alternate full-width sections (spec, reviews, offices) that sit on the ground like a white face on the profile.
- **Profile Grey** (#dcdfdb): 1px structural rules (header border, section borders, list dividers, panel borders) and the fill behind a photo while it loads.
- **Rule Grey** (#c4c8c3): input borders, the dashed border of pending slots, the underline of inline links in muted copy, the scrollbar thumb.
- **Muted** (#4e5659): secondary text, leads, table values, condensed labels; 6.92:1 on the page ground, 7.5:1 on white.
- **Galvanised Steel** (#8b9399): a cool mid grey; in the build it appears only as the hover border of form fields.

### Named Rules
**The One Field Rule.** Film blue fills exactly three things: the film band, the order-steps section and the footer. Everywhere else it is a line or a word, never a panel, a card or a background block.

**The Earned Yellow Rule.** Sun yellow appears on the logo mark, the primary action and the steel in the drawings, and nowhere else: not hover text, not a second button, not a highlight, not decoration. Its scarcity is what makes the action findable.

## Typography

**Display Font:** Sofia Sans (variable, weights 100 to 1000, self-hosted woff2, latin and latin-ext subsets; falls back to ui-sans-serif, system-ui)
**Body Font:** Sofia Sans (same files)
**Label/Mono Font:** Sofia Sans Condensed (variable, self-hosted), always in uppercase caps

**Character:** A plain, sturdy grotesque set heavy and tight for headings reads like a nameplate on factory equipment; the condensed caps read like the ink-jet marking printed along a uPVC profile. The pairing is one family, so it never looks designed for its own sake.

### Hierarchy
- **Display** (800, 2.375rem on phones, 2.625rem from 400px, 3.5rem from 640px, 4rem from 1024px, up to the token size at 1280px; line-height 1.05; -0.02em): the home H1 only, capped at 16ch.
- **Headline Large** (800, 2.5rem, then 3rem from 640px, up to the token size at 1024px; 1.05): inner-page H1 in the page header and on the 404, capped at 20ch.
- **Headline** (800, 2rem, then 2.5rem from 640px, up to the token size at 1024px; 1.05): section H2s, capped between 14ch and 22ch. The footer's H2 runs one step larger (3rem) as the page's closing line.
- **Title** (800, 1.375rem to 1.75rem by context; 1.05 or snug): H3s for order steps, offices, products, "how we build" rows.
- **Lead** (400, 1.125rem on phones, the token size from 640px; muted): the single line under a heading, capped at 44ch to 60ch.
- **Body** (400, the token size, line-height 1.6, kerning and ligatures on, `text-wrap: pretty`): running copy; FAQ answers capped at 62ch.
- **Button** (700, the token size; 0.875rem on small buttons): every button and the nav links (which run at 600).
- **Label** (Sofia Sans Condensed 700, the token size, 0.08em, uppercase, muted): the spec label set above its value in a definition list (Address, Phone, Hours, Founded, Offices).
- **Film Print** (Sofia Sans Condensed 700, 0.8125rem on phones, the token size from 640px, 0.08em, uppercase): the film band and the footer's print strip. Product type lists use the same condensed caps at 0.9375rem to 1.0625rem with 0.05em tracking.
- **Figure** (800, tabular numerals): the Google rating at the token size; the rate at 2.25rem; phone numbers at 1.5rem to 2.5rem. Tables, definition values and anything marked tabular use tabular numerals.

### Named Rules
**The No Eyebrow Rule.** Nothing sits above a heading: no kicker, no eyebrow, no small-caps label. The heading names its section on its own, and its one lead line goes under it.

**The Printed Caps Rule.** Condensed caps are reserved for what would be printed on a frame: the film band, spec labels above their values, product type lists and drawing callouts. Never for headings, buttons or running text.

## Layout

One set of edge lines runs down every page. All full-width sections and the header share the same side padding: 20px on phones, 44px from 768px, 80px from 1024px. Content fills the width inside those edges; line length is held by `ch` caps on headings and text rather than by a container.

From 1024px, sections sit on a 12-column grid with 40px or 56px gutters. Recurring splits: 7/5 for the home hero and inner page headers (text left, real photo right), 6/6 for the spec (drawing left, table right), 4/8 for FAQ, reviews and "how we build" (heading left, content right), 5/7 for the About story (photo left). Below 1024px everything stacks in reading order; the home hero on a phone runs H1, line, film band, request form, photo.

Vertical rhythm is fixed: home sections take 80px top and bottom, 112px from 1024px; inner-page content sections take 64px, 96px from 1024px. A heading sits 48px above its content and its lead 16px below it. Grounds alternate between the uPVC-white page and white faces bounded by 1px grey rules, with film blue for the order steps and the footer.

The header is sticky at 64px. The desktop nav appears from 1280px; below it a menu button opens a full-width panel. Below 1024px a fixed bottom bar carries Call, WhatsApp and the primary action. The products page adds a sticky jump nav under the header. Photos keep to two proportions: portrait 4:5 (gallery, products, About, desktop hero) and 4:3 (phone hero, product sections). Breakpoints are Tailwind's defaults (640, 768, 1024, 1280px) plus 360px and 400px steps for the hero form and H1.

## Elevation & Depth

The system is flat. Depth comes from tone and line: white faces sitting on the uPVC-white ground, 1px profile-grey rules around them, and a 2px ink rule where a block begins. Buttons, cards, panels and photos carry no shadow. Exactly two things lift off the page, both because they physically sit over something else.

### Shadow Vocabulary
- **Plate** (`box-shadow: 0 18px 40px -18px rgb(21 24 26 / 0.45)`): the profile-end plate laid over the corner of the hero photo.
- **Dropdown** (`box-shadow: 0 12px 32px -12px rgb(21 24 26 / 0.25)`): the products menu under the desktop nav.

### Named Rules
**The Flat Film Rule.** Surfaces are flat at rest and on hover. A shadow is allowed only on an element that overlaps other content (the plate, the dropdown); everything else separates by rules and white faces.

## Shapes

The form language is the welded uPVC corner: square, slightly eased, never razor sharp and never soft. Things you press or type into take 8px corners; photos, panels, plates, the dropdown and tags take 4px; everything else is square. Tailwind's whole default radius scale is set to 0, including `rounded-full`, so a stray utility cannot round anything. The few true circles (the numbered spec discs) use `rounded-[50%]`; circles inside drawings are SVG.

Lines carry the structure: 1px profile grey to divide, 2px ink to start a block, 1.5px ink or white for outline buttons, dashed rule grey for a pending slot. Illustration is line drawing only: cut profile ends and a window section, drawn in ink outlines (1.2px to 2.4px) with chambers in thinner line, the steel filled sun yellow and stroked sun text, gaskets solid ink, glass a pale blue. No icon tiles, no blobs, no decorative shapes.

### Named Rules
**The Welded Corner Rule.** 8px for controls, 4px for surfaces, 0 for the rest. No pills. `rounded-full` is 0 in this build; a circle is `rounded-[50%]`.

## Components

### Buttons
Plain, solid and big enough for a thumb.
- **Shape:** gently squared corners (8px).
- **Primary:** sun yellow with ink text, 48px tall, 20px side padding, bold 0.9375rem. It always says "Book a free site measurement" and links to the enquiry form.
- **Hover / Focus:** fill deepens to sun deep; pressing nudges it 1px down; colour and transform ease over 150ms and switch off under reduced motion. Focus is the global ring: 2px film blue, 3px offset.
- **Outline:** transparent with a 1.5px ink border and ink text; on hover it fills ink with white text. The secondary action on light grounds ("Ask on WhatsApp", "Call", "Go to the home page").
- **WhatsApp:** WhatsApp green with ink text; hover fills deep green with white text.
- **On film:** transparent with a 1.5px white border at 80% and white text; hover fills white with film-blue text. The footer's secondary action.
- **Small:** 40px tall, 16px side padding, 0.875rem; used only for the header's primary action from 1024px.

### Text Links
- **Standalone:** bold film-blue text with a film underline at 30% that goes solid on hover, 1px thick, 0.2em offset ("See all our work", "Get directions").
- **Inline in muted copy:** bold ink text with a rule-grey underline that turns ink on hover (phone and WhatsApp under the hero form).

### Cards / Containers
There are no cards in the usual sense. Blocks are ruled, not boxed.
- **Ruled block:** a 2px ink rule on top, 20px of space, then content on no background and no corner. Reviews (quote at 1.125rem relaxed, name bold and town muted) and offices (town as H3, district muted, then label-over-value pairs).
- **Panel:** a white face with a 1px profile-grey border and 4px corners, 16px padding on phones and 24px from 640px (the hero request); 24px to 40px on the contact form. The drawing panel is the same shape on the uPVC-white ground.
- **Shadow Strategy:** none; see Elevation & Depth.

### Inputs / Fields
- **Style:** 48px tall, white, 1px steel-grey border (3:1 on white; ink on hover, film blue on focus), 8px corners, 16px side padding, 1rem ink text; placeholder muted at 80%. The label sits above in bold 0.875rem ink.
- **Hover:** the border turns galvanised steel.
- **Focus:** the border turns film blue with a 2px film outline at 25% and no offset.
- **Error:** the border and a 0.875rem message under the field turn red. The status box after sending is an 8px-cornered bordered note: green tint for sent, red tint for failed.

### Navigation
- **Header:** white, sticky, 64px, 1px profile-grey bottom rule. Logo mark at 32px beside "Sun Industries" in 800 weight at 1.1875rem. Nav links in 600 weight at 0.9375rem ink; hover turns film blue; the current page is film blue with a 2px film underline. The phone number with its icon sits right, then the small primary button.
- **Products dropdown:** a white 4px panel with a profile-grey border and the dropdown shadow; items wash film tint with film text on hover. It opens on hover and on focus within; the chevron turns over.
- **Mobile:** a 44px menu button (8px corners, grey border that turns ink on hover) opens a full-width white panel of 1.125rem bold rows divided by grey rules, ending in the phone number and a full primary button, over an ink backdrop at 40%.
- **Breadcrumbs:** 0.875rem muted links with chevrons; the current page bold ink.
- **Jump nav (products):** sticky under the header on the page ground at 95% with a blur; 48px-tall bold links whose 2px bottom border turns film blue on hover.

### Film Band (signature)
The protective film laid across the page: a 44px strip (48px from 640px) of film blue printed in condensed white caps at 85% with the spec on repeat ("Sun Industries · 1.2mm steel inside · EPDM gaskets · 20-year frame warranty · Made to measure · Remove film after fitting"), divided by small white dots at 50%, with a 1px white line at 25% along its top edge where the film catches the light. It sits across the foot of the home first viewport (inside the hero copy on phones) and under every inner page header. The print repeats facts stated elsewhere, so it is hidden from screen readers.

**The One Moment Rule.** The film band is laid once on load: it unclips from left to right over 1.1s with a fast-out ease (`cubic-bezier(0.16, 1, 0.3, 1)`) after 0.15s, and never moves again. It shows at once under reduced motion. Nothing else on the site animates on load or on scroll.

### Spec Table and Section Drawing (signature)
"What is inside every frame": a section drawing through the bottom of a window on the left, the spec as a plain two-column table on the right, numbered to each other.
- **Rows:** 1px grey rule above each; the part name bold ink after a 28px ink disc with a white condensed number; the value muted. The terms rows (warranties, rate, order to fitting) start under an ink rule and set their value at 1.375rem in 800 weight with tabular numerals.
- **Interaction:** hovering or focusing a row (rows are keyboard-focusable) washes it in film tint and dims every other part of the drawing to 18% opacity over 0.2s, so only that part stays lit.
- **Drawing:** ink outlines with a ruled sill; steel in sun yellow; gaskets in ink; glass in pale blue; numbered ink marker discs with white condensed numbers on 1.5px leader lines.

### Profile-End Plate
The cut end of a sash profile drawn on a white 4px plate (12px top and bottom, 16px at the sides) with the plate shadow, laid over the lower corner of the hero photo: uPVC walls and chambers in ink, the steel in yellow, the gasket in black, two condensed callouts ("1.2MM STEEL", "EPDM GASKET").

### Photo Frame
Real fitted work in a 4px frame on a profile-grey fill. Photos load plainly, with no wipe or fade. With a mouse, and only when motion is allowed, the photo zooms 3% inside its frame over 0.6s. Gallery photos open a full-screen lightbox on ink at 95% with 8px controls on white at 10%.

### FAQ Disclosure
A list held between ink rules top and bottom, divided by grey rules. Each question is a 64px-minimum row in bold 1.125rem ink that turns film blue on hover, with a film-blue plus that turns 45 degrees over 0.2s when open. The answer is muted, capped at 62ch.

### Order Steps
The film-blue field in the middle of the home page: a white H2, the primary action beside it, then four steps in a row from 1024px, each under a 2px white rule at 30%, with a tabular step number at 60% white before a 1.5rem white title and a line of copy at 80% white.

### Footer
The page ends on the film: a film-blue field with a condensed print strip along the top (white at 35%), the closing H2 "Book a free site measurement" with the primary and on-film buttons, the phone number large in 800 weight, the three offices as equal cells divided by 1px white lines at 15% inside a 4px group, then plain link columns.

### Mobile Action Bar
Below 1024px, a bar fixed to the bottom on white at 95% with a blur and a grey top rule: a 48px Call button (ink border at 20%), a 48px WhatsApp button, and the primary action filling the rest. It stays hidden while the page's own hero actions are on screen, so the same action never shows twice.

### Pending Markers
While placeholders are switched on, a detail the client has not sent shows as "[label]: to be provided": a dashed rule-grey box on the page ground with 4px corners, a dashed underline inline (muted, or white on film), a dotted sun-text underline, or a dashed sun-text tag on a sample review. All of them vanish when placeholders are switched off for launch.

## Do's and Don'ts

### Do:
- **Do** start every full-width section on the shared page edges (20px, 44px from 768px, 80px from 1024px).
- **Do** give each section one heading, one lead line under it, then facts as ruled lists, tables or label-over-value pairs.
- **Do** begin a block with a 2px ink rule and divide its parts with 1px profile-grey rules.
- **Do** word the primary action exactly "Book a free site measurement", in sun yellow with ink text, 48px tall, 8px corners.
- **Do** keep film blue to the film band, the order steps and the footer; elsewhere use it only for links, the focus ring, selection and the current nav item.
- **Do** show real fitted work in 4px frames on a profile-grey fill, at 4:5 or 4:3.
- **Do** draw parts as ink line drawings with the steel in sun yellow.
- **Do** set rates, phone numbers and ratings in tabular numerals.
- **Do** keep every tap target at least 44px (controls are 48px).
- **Do** honour reduced motion: the band shows at once and transitions switch off.

### Don't:
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** use sun yellow for anything but the logo, the primary action and the steel in drawings: no yellow hover states, no yellow secondary buttons, no yellow highlights.
- **Don't** add a second film-blue field, or a second film band in the same viewport.
- **Don't** animate on scroll: no reveals, fades, parallax, counters or loaders.
- **Don't** use `rounded-full` for a circle (it is 0 here); use `rounded-[50%]`.
- **Don't** round anything beyond 8px on controls and 4px on surfaces; no pills.
- **Don't** put shadows on cards, panels, buttons or photos.
- **Don't** build the category page: a full-bleed interior photo, a slogan and three icon cards.
- **Don't** set headings, buttons or running text in condensed caps.
- **Don't** put renders or stock photos in a photo frame as if they were fitted work.

### Known drift in the build (recorded, not canonized)
These are differences between the rules above and the code as it stands. They are listed so they get fixed, not copied. (Fixed on 2026-12-12 after this list was first written: yellow hovers on film blue and in the lightbox, 60% footer text, white-on-green WhatsApp foregrounds, 1.69:1 field borders, the unused film-deep token and shell utility, and the PRODUCT.md colour note.)
- The yellow button carries other wording in three places: "See windows, doors and mesh" on the 404, "Ask about mosquito mesh" on the products page (from the product data), and "Send enquiry" or "Send enquiry on WhatsApp" as the contact-form submit.
- Error states use Tailwind's default reds; there is no error token.
- The mobile action bar slides in and out over 300ms as the hero actions scroll away: the one piece of scroll-linked motion besides the band. It is functional state, but it bends the One Moment Rule.
- Its primary action is set in 600 weight at 0.875rem by hand, not through the button component (700 weight).
- The photo zoom runs at two timings: 0.6s fast-out in the photo frame, 0.5s ease-out on the home product grid.
- Condensed caps come in three trackings and two weights: 0.08em at 700 (film print, labels), 0.05em at 600 or 700 (type lists on the home grid and the products page), 0.06em in the drawing callouts.
- Drawing colours are hard-coded in the SVGs, duplicating ink, muted, sun and sun text, and adding a glass blue (#d3e0f1, #eef3fa) that has no token.
- Tailwind's `text-5xl` sets line-height 1 on the inner-page H1 between 640px and 1024px, against the 1.05 heading leading.
