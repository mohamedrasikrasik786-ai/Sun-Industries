# Sun Industries, Design Audit: where the site looks AI-made (2026-12-12)

Why the site reads as "AI slop": it is built from the patterns every generated site ships, in the same order, on every page. None of them is wrong alone. Together they say "template", which works against the one thing the site must do: make a family or a builder trust a local fabricator enough to call.

Sources: a code and screenshot review of all 7 pages at 1440, 1024, 768 and 375 wide, plus Impeccable's detector (`impeccable detect`).

## Site-wide tells

| # | Pattern | Where | Why it reads as AI | Fix in the redesign |
|---|---|---|---|---|
| 1 | Yellow uppercase pill above every heading ("WHAT WE MAKE", "INSIDE THE FRAME", "OUR WORK", "ABOUT US", "REVIEWS", "QUESTIONS", "CONTACT", "404") | `SectionHeading` / `PillBadge`, every section on every page | The number one generated-site tell: label, heading, subheading, grid, repeated | Headings introduce sections on their own. Structure comes from the page's own system, not stickers |
| 2 | Same section scaffold everywhere: pill, bold H2, grey sentence, grid of boxes | All pages | Nothing varies in scale, density or rhythm, so no section is memorable | Vary the section forms: tables, lists, photo bands, a drawing |
| 3 | Three fonts, including Space Grotesk (Impeccable's overused-font list) for numbers and labels | `global.css`, `BaseLayout` | Space Grotesk numbers in big type is a stock AI look | New two-family pairing chosen for the trade |
| 4 | Big stat numbers ("20+", "20-yr", "1 week") in cards | About page `StatCard` row, home hero facts | Stat strips and counters are a generic proof device | Facts set inside sentences and spec rows, with units |
| 5 | Footer headline in two tones ("Built in" grey, "Nagercoil," white, "trusted for" yellow, "years." grey) | `Footer.astro` | Two-tone grey/black headline is a named AI tell | One plain closing line with the action |
| 6 | Giant particle text "Sun Industries" that scatters and gathers | `ParticleText` in the footer (515 lines of canvas code) | A gimmick with no job; costs CPU on phones | Removed |
| 7 | Full-screen sun loader, about 6 seconds, gradient text | `SunLoader` (gradient-text detector hit) | Hides the page, hurts first impression and Core Web Vitals | Removed |
| 8 | Every heading starts grey and lights up word by word on scroll | `ScrollTextHighlight` on inner pages | Scroll trick on every heading; low contrast until you scroll | Removed |
| 9 | Smooth-scroll library | `SmoothScroll` (Lenis) | Hijacks native scrolling, heavier on low-end phones | Removed; native scroll |
| 10 | Radial colour fill that follows the pointer on every button | `RadialButtons`, `.btn-radial` | Decoration for its own sake; extra listener | Plain, firm button states |
| 11 | Clip-path "wipe" reveal on every photo | `RevealImage` | Fade/wipe-on-scroll for every image is a generated-site habit | Photos simply load |
| 12 | Decorative grid-line backgrounds | `.mesh-texture`, `.blueprint-grid` (detector hit) | Hairline grids are a generated-UI signature unless it is a real drawing surface | Kept only where it is a real drawing surface, or removed |
| 13 | Dark band with "01 02 03 04" big numbers | `ProcessSteps` | The numbered-steps band is a template block | Rebuilt in the new system |
| 14 | Quote-icon review cards | `ReviewCard` | Generic testimonial card | Reviews as named, sourced lines |
| 15 | Arrow-in-a-box chips on product tiles, gradient overlays on photos | `ProductGrid` | Template product tiles | Rebuilt |
| 16 | Dashed "to be provided" boxes as big as photos | About (4 boxes), Contact, Reviews | Fine for review, but the page shape depends on them | Smaller, one line each, until the client sends content |

## Page by page

**Home.** Hero is a fair split but generic (pill-free H1, two buttons, three-number strip, photo collage). Then pill + heading sections in a row. The frame cross-section is the one genuinely specific thing on the site; keep the idea, rebuild it in the new system.

**Products.** Pill H1, a big ₹ number, check-icon type chips in boxes, alternating left/right photo rows (a template pattern), glass options as chips, a spec table with an icon in every row and coloured status dots, a dark "question we hear most" box, then the full FAQ. Spec table is the right content; the icons and dots are decoration.

**Our Work.** Pill H1 and "Tap any photo to see it full size" above a gallery. Photos have no captions (place, product, glass).

**About.** Pill H1, three stat cards, a list with yellow left borders, four dashed photo boxes, office cards. Reads as a template "About" page.

**Reviews.** Pill H1, rating line, sample review cards, full FAQ, then "Have a question we have not answered?" with a button. The rating line and the dashed "Google listing link" box carry the page.

**Contact.** Pill H1, call/WhatsApp buttons, a form in a bordered box, office cards. The most useful page; mainly needs the new system.

**404.** Pill "404" above the H1 and three buttons of equal weight.

## Performance notes

- Loader, Lenis, particle canvas, radial-button listener and the scroll-highlight script all run on every page.
- Three Google font families (Archivo variable, Space Grotesk, DM Sans in 4 weights).
- The lightbox ships an `<img src="">` (detector: broken image) until a photo opens.

## What the redesign keeps

Product truth and copy facts, the data files and their tokens, the SEO/AEO work (titles, schema, sitemap, llms.txt), the enquiry form logic, the phone bar on phones, the honest placeholder system, and the real photos.
