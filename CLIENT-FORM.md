# Final client form (Google Form)

One last round of questions for the client, written 2026-12-16. It replaces the
"Waiting on the client" list in `PRE-LAUNCH-PLAN.md`. Everything we can decide
ourselves is decided at the bottom of this file and is not asked.

**Built 2026-12-16** as a Google Form in Rasik’s Drive ("Sun Industries website: final details"), with an Apps Script project that made it (safe to delete). The form links are kept out of this repo; open the form from Google Forms.

**Form title:** Sun Industries website: final details

**Form description:** These are the last details we need before your website
goes live. It takes about 10 minutes on your phone. Anything left blank stays
off the website.

Put the reply-by date in the WhatsApp message that sends the link, not in the form.

**Settings:** the photo upload question needs her to sign in with Google (her
Gmail works). The photos land in your Google Drive.

---

## Section 1: Products and price

**1. Do you still make and fit mosquito mesh?**
Multiple choice, required: Yes / No

**2. Which uPVC profile brand do you use?**
Short answer, required.
Help text: Customers ask this most on the phone. If you use more than one brand, write all of them.

**3. Is ₹330 per sq ft a starting price or a fixed price?**
Multiple choice, required:
- Starting price (some windows cost more)
- Fixed price for every window and door

**4. What does the ₹330 price include?**
Checkboxes, required: Glass / Fitting at the site / Transport / GST / None of these

## Section 2: Offices and phone numbers

**5. Salem office: full address and Google Maps link**
Paragraph, required.
Help text: If you have no shop in Salem, write the area you cover.

**6. Hosur office: full address and Google Maps link**
Paragraph, required.
Help text: If you have no shop in Hosur, write the area you cover.

**7. Which number should each office show?**
Multiple choice grid, required (turn on "Require a response in each row").
- Rows: Nagercoil, Salem, Hosur
- Columns: 94439 09071, 73051 15270, 88709 17456

**8. Which number should get WhatsApp messages from the website?**
Multiple choice, required: 94439 09071 / 73051 15270 / 88709 17456

**9. Working days and hours**
Short answer, required.
Help text: Example: Monday to Saturday, 9:00 AM to 6:00 PM. If one office is different, write that too.

## Section 3: Website address

**10. What is your current website address?**
Short answer, required.
Help text: Example: www.yourcompany.com

**11. Who manages your website hosting?**
Short answer, required.
Help text: Name and phone number. Do not write any password here. We will get the login on a call.

## Section 4: Reviews and photos

**12. Can we show reviews from your Google listing on the website?**
Multiple choice, required: Yes / No
Help text: We show the customer's first name and what they wrote.

**13. Upload photos of your work**
File upload, optional. Allow only images, up to 10 files, max 100 MB.
Help text: We need about 8 photos of windows and doors fitted at customer homes, and 1 of fitted mosquito mesh. Take them in daylight, facing the window straight on. Send the original photos from your gallery, not screenshots. More than 10? Send them on WhatsApp as a Document so the quality stays.
Put last on purpose: it is optional and needs a Google sign-in, so the required answers come first.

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

## Where each answer goes

| Question | File |
|---|---|
| 1 | `products.json` (remove the mesh group on "No"), home, schema |
| 2 | `specs/upvc.json` `profileBrand` |
| 3, 4 | Products page, FAQ, schema price wording |
| 5, 6 | `offices.json` (address, locality, postalCode, mapUrl) |
| 7 | `offices.json` `phone` |
| 8 | `business.json` `phone` (the WhatsApp and Call buttons use it) |
| 9 | `offices.json` `hours` and `openingHours` |
| 10, 11 | `SITE_URL` in `astro.config.mjs`, deploy |
| 12 | `reviews.json` (replaces the demo reviews) |
| 13 | Gallery, mesh tile, products page |
