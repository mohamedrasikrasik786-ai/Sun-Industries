# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences with equal weight (confirmed 2026-12-12):
- Homeowners building or renovating a house in and around Nagercoil, Salem and Hosur (Tamil Nadu), mostly on phones, comparing local uPVC fabricators on rate and quality before calling.
- Builders, contractors and architects placing larger or repeat orders for projects.

Both want to know, fast: what Sun Industries makes, what is inside the frame, what it costs, and how to reach the nearest office.

## Product Purpose

The website for Sun Industries, a maker of uPVC windows, uPVC doors and mosquito mesh since 2006. It exists to turn a visitor into a phone call, a WhatsApp message or a booked free site measurement. Success is a visitor who trusts the spec and the rate enough to make contact.

## Positioning

Sun Industries states the exact spec before you pay (1.2mm steel reinforcement in every frame, EPDM gaskets, 20-year frame warranty, 1-year hardware warranty) and quotes a published rate (₹330 per sq ft), where most local competitors give only a price. Customers say they choose it for two things: the rate and the quality. The client's most common phone question is about the profile brand and the quality of the product.

## Operating Context

- Visitors arrive from Google search, Google Maps and WhatsApp links; most read on a phone.
- The buying route: call or WhatsApp, free site measurement at the home or site, made to measure in the workshop, fitted by the team. About 1 week from order to fitting.
- Three offices: Nagercoil (Kanyakumari District), Salem (Salem District), Hosur (Krishnagiri District). Street addresses, office phones and hours are not yet provided.

## Capabilities and Constraints

- Static Astro 7 + Tailwind CSS v4 site on the client's own hosting (Plan 1: 6 pages: Home, Products, Our Work, About, Reviews, Contact, plus 404). No backend, no CMS; an admin panel may come later, so content stays in JSON under `src/content/`.
- Products: uPVC windows (sliding 2-track, sliding 3-track, casement, fixed, ventilator), uPVC doors (sliding, French, casement), mosquito mesh. Never add steel windows/doors, laser cutting, clamps or printing.
- Glass options: 4, 5, 6, 8mm; toughened, frosted, tinted, double glazed.
- Enquiry form sends by Web3Forms when a key is set, otherwise opens WhatsApp.
- Undecided / pending from the client: profile brand, whether ₹330 is a starting or flat rate and what it includes, warranty terms, office addresses, email, real reviews, more photos, logo files and brand colours.

## Brand Commitments

- Name: Sun Industries. Logo: the yellow sun mark in `src/assets/Logos/` (the only asset in hand).
- Colours, fonts and the rest of the look were not fixed (confirmed 2026-12-12). Rasik chose the "Fresh off the line" world on 2026-12-12 (film blue, uPVC white, EPDM black, sun yellow for logo, main action and steel); see DESIGN.md. The client may still send brand colours through `BRAND-COLORS-TEMPLATE.md`.
- Copy: plain English, no em dashes, only the three office towns, never invented facts.
- The site must not feel too premium (local families think they can't afford it), too cheap (a roadside shop or template), too techy (a software startup) or too animated (loaders, particles, scroll tricks that slow phones).

## Evidence on Hand

- 11 real photos of fitted and displayed doors and windows in `src/assets/gallery/` (portrait, 591 to 1200px wide). No photos of mosquito mesh, the workshop, the team or the founder.
- Google rating 4.8 from 6 reviews (no review texts or Google link yet).
- Founded 2006 by Mr. A. Iyappan (spelling to be confirmed).
- `src/assets/site/hero-upvc-window-on-hill.jpg` is a render, not real work.
- The 4 reviews in `src/content/reviews.json` are invented samples (`demo: true`); never present them as real.
- No certifications, awards, customer logos or project counts exist; do not fabricate any.

## Product Principles

1. Show the spec, not adjectives: every claim is a number or a part the visitor can check.
2. Real work only: photos of what Sun Industries made and fitted, never renders or stock passed off as theirs.
3. Contact in one tap from anywhere, on a phone first.
4. Honest about what is pending: missing client facts stay visibly marked until supplied.
5. Fast on a budget phone over mobile data.

## Accessibility & Inclusion

WCAG 2.1 AA contrast and keyboard access; 44px tap targets; respects reduced motion. Readers often use English as a second language (Tamil first), so short sentences and plain words.
