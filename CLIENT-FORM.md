# Final client form (Google Form)

One last round of questions for the client, written 2026-12-16. It replaces the
"Waiting on the client" list in `PRE-LAUNCH-PLAN.md`. Everything we can decide
ourselves is decided at the bottom of this file and is not asked.

**Built 2026-12-16** as a Google Form in Rasik’s Drive ("Sun Industries website: final details"), with an Apps Script project that made it (safe to delete). The form links are kept out of this repo; open the form from Google Forms.

**Shortened 2026-12-23** to 10 questions on one page, mostly taps. She may only answer once, so everything that blocks launch is in it. No Google sign-in is needed.

**Form title:** Sun Industries website: final details

**Form description:** 10 quick questions, mostly taps. About 2 minutes.

1. **Do you still make and fit mosquito mesh?** Yes / No
2. **Which uPVC profile brand do you use?** Short answer. Help text: Just the brand name.
3. **What does the ₹330 price include?** Checkboxes: Glass / Fitting at the site / Transport / GST / None of these
4. **What is the ₹330 per sq ft price for?** All windows and doors / Windows only / Starting price only, some types cost more
5. **Salem and Hosur office addresses.** Optional. Help text: Easier way: send both locations on WhatsApp and leave this blank.
6. **Where can customers visit you?** Checkboxes: Nagercoil workshop (Kottakarai) / Nalloor / Salem / Hosur / No visits, we go to the customer
7. **What are the Salem and Hosur office hours?** Monday to Saturday, 8:30 AM to 6 PM / No fixed hours, call first / Other
8. **Which number should get WhatsApp messages from the website?** 94439 09071 / 73051 15270 / 88709 17456
9. **Can we use the reviews and photos from your Google listing?** Yes / No
10. **What is your website address, and who looks after it? (name and phone)** Short answer

Asked on WhatsApp instead: photos, and anything wrong on the review site.

## Answers (2026-12-23)

| # | Answer | On the site |
|---|---|---|
| 1 | Yes, mesh is still made and fitted | Stays |
| 2 | Not clear from the spelling | **Open:** ask for the exact brand name. Nothing published |
| 3 | Glass and fitting | "with glass and fitting"; transport and GST are extra |
| 4 | Starting price, some types cost more | "From ₹330 per sq ft" everywhere |
| 5, 7 | No: she does not want Salem and Hosur shown | Both removed; the site check fails if they come back |
| 6 | Kottakarai workshop and Nalloor | Both shown as places to visit |
| 8 | 73051 15270 | `business.json` `whatsapp`. Calls stay on 94439 09071 |
| 9 | Yes, Google reviews and photos may be used | **To do:** add the reviews to `reviews.json` |
| 10 | No | **Open:** domain and hosting |

**Coming:** the location of a new showroom. Add it to `offices.json` when she sends it.

---

## Decided without asking

| Item | Decision |
|---|---|
| Logo and colours | Use the logo files we already have. The colours come from the design. |
| Founder name | Keep "Mr. A. Iyappan" (matches her email address). |
| Enquiry email | Website enquiries go to iyappansun@gmail.com. |
| Nagercoil address and Google review link | From the Maps listing she sent. |
| The 3 printed-glass photos | Removed 2026-12-22: the frames are wood, not uPVC. |
| Warranty terms | Show "20-year frame, 1-year hardware" only; remove the warranty-terms slot from the products page. |
| Clamps, laser cutting, UV printing, interior, hardware | Stay off the site; Plan 1 is uPVC only. |
| What if a question comes back blank | That detail stays off the site at launch. |
| Which number each office shows | All 3 numbers stay on the contact page. |

## Where each answer goes

| Question | File |
|---|---|
| 1 | `products.json` (remove the mesh group on "No"), home, schema |
| 2 | `specs/upvc.json` `profileBrand` |
| 3, 4 | Products page, FAQ, price calculator note |
| 5 | `offices.json` (address, locality, postalCode, mapUrl) |
| 6 | `offices.json`, the visit block on Home and Contact |
| 7 | `offices.json` `hours` and `openingHours` |
| 8 | `business.json` `whatsapp` |
| 9 | `reviews.json` (replaces the demo reviews), gallery photos |
| 10 | `SITE_URL` in `astro.config.mjs`, launch |
