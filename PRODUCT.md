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

The website for Sun Industries, a maker of uPVC windows, uPVC doors and mosquito mesh since 2006. It has three goals, in order (Rasik, 2026-12-22): build trust, show people they can go there and get the product, and say who Sun Industries is. Success is a visit, a phone call, a WhatsApp message or a booked free site measurement.

## Positioning

Sun Industries states the exact spec before you pay (1.2mm steel reinforcement in every frame, EPDM gaskets, 20-year frame warranty, 1-year hardware warranty) and quotes a published rate (₹330 per sq ft), where most local competitors give only a price. Customers say they choose it for two things: the rate and the quality. The client's most common phone question is about the profile brand and the quality of the product.

## Operating Context

- Visitors arrive from Google search, Google Maps and WhatsApp links; most read on a phone.
- The buying route: call or WhatsApp, free site measurement at the home or site, made to measure in the workshop, fitted by the team. About 1 week from order to fitting.
- Three offices: Nagercoil (Kanyakumari District), Salem (Salem District), Hosur (Krishnagiri District). Nagercoil has its address, map link and hours (Monday to Saturday, 8:30 AM to 6 PM, read from the Google listing 2026-12-22). Salem and Hosur details are not yet provided.

## Capabilities and Constraints

- Static Astro 7 + Tailwind CSS v4 site on the client's own hosting (Plan 1: 6 pages: Home, Products, Our Work, About, Reviews, Contact, plus 404). No backend, no CMS; an admin panel may come later, so content stays in JSON under `src/content/`.
- Products: uPVC windows (sliding 2-track, sliding 3-track, casement, fixed, ventilator), uPVC doors (sliding, French, casement), mosquito mesh. Never add steel windows/doors, laser cutting, clamps or printing.
- Glass options: 4, 5, 6, 8mm; toughened, frosted, tinted, double glazed.
- Enquiry form sends by Web3Forms when a key is set, otherwise opens WhatsApp.
- Undecided / pending from the client: profile brand, whether ₹330 is a starting or flat rate and what it includes, warranty terms, office addresses, email, real reviews, more photos, logo files and brand colours.

## Brand Commitments

- Name: Sun Industries. Logo: the client's own blue and green "Sun" monogram, received 2026-12-23, in `src/assets/Logos/` (it replaced our pitch-stage yellow sun).
- Colours, fonts and the rest of the look were not fixed (confirmed 2026-12-12). The look is "The open workshop" since 2026-12-22; see DESIGN.md. The client may still send brand colours through `BRAND-COLORS-TEMPLATE.md`.
- Copy: plain English, no em dashes, only the three office towns, never invented facts.
- The site must not feel too premium (local families think they can't afford it), too cheap (a roadside shop or template), too techy (a software startup) or too animated (loaders, particles, scroll tricks that slow phones).

## Evidence on Hand

- 8 real photos of uPVC windows and doors and 2 of the workshop in `src/assets/gallery/`. Five (both workshop photos among them) come from the client's own uploads on the Google listing. No photos of mosquito mesh or the founder.
- Google rating 4.9 from 7 reviews (2026-12-22); the site links to them.
- Founded 2006 by Mr. A. Iyappan (spelling to be confirmed).
- Removed 2026-12-22, never restore: 2 AI-generated door scenes, 1 render, 3 photos of wooden doors and windows, 4 invented reviews.
- No certifications, awards, customer logos or project counts exist; do not fabricate any.

## Product Principles

1. Show the spec, not adjectives: every claim is a number or a part the visitor can check.
2. Real work only: photos of what Sun Industries made and fitted, never renders or stock passed off as theirs.
3. Contact in one tap from anywhere, on a phone first.
4. Missing facts are left out of the page and tracked in PRE-LAUNCH-PLAN.md, never invented and never shown as an empty slot.
5. Fast on a budget phone over mobile data.

## Accessibility & Inclusion

WCAG 2.1 AA contrast and keyboard access; 44px tap targets; respects reduced motion. Readers often use English as a second language (Tamil first), so short sentences and plain words.
