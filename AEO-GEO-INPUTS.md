# AEO / GEO, what I need from you

Fill in what you can, leave the rest blank. Answer next to each arrow.
Priority order matters: Tier 1 blocks everything, Tier 4 is polish.

AEO = Answer Engine Optimization (Google AI Overviews, featured snippets).
GEO = Generative Engine Optimization (ChatGPT, Gemini, Perplexity, Claude
recommending Sun Industries by name).

Both run on the same fuel: verifiable facts, published in a structure a
machine can read and quote. Right now this site has none of that markup,
so nothing can cite it confidently.

---

## Tier 1, blockers (I cannot build the technical layer without these)

1. **Final domain name** (e.g. sunindustries.in)
   Needed for: canonical tags, sitemap.xml, robots.txt, llms.txt, Open
   Graph URLs, and the schema `@id` that ties every page to one entity.
   Without it every other item below is unusable.
   -> 

2. **Full postal address with pincode**
   Door/shop number, street, area, Nagercoil, Kanyakumari District, Tamil
   Nadu, PIN. This is the single most important local entity fact.
   -> 

3. **Google Business Profile link** (or the Google Maps share link)
   Gives me exact latitude/longitude for geo coordinates, and it is the
   number one source AI tools cross-check a local business against.
   -> 

4. **Working hours, per day**
   Including weekly off and lunch break if any. Currently only "closes
   6:00 PM" is known.
   Mon: ->   Tue: ->   Wed: ->   Thu: ->   Fri: ->   Sat: ->   Sun: -> 

5. **Business email address**
   -> 

---

## Tier 2, high impact

6. **Real customer testimonials, with permission to publish**
   The three on the homepage right now (Ravi K., Meena S., Suresh P.) are
   invented demo placeholders and must come off before launch. I need
   name, town, and quote for each real one. Review schema built on fake
   reviews is a penalty risk, so I will not mark up anything invented.
   -> 

7. **Every other place Sun Industries exists online**
   Justdial, IndiaMART, Sulekha, TradeIndia, Facebook, Instagram,
   YouTube, WhatsApp Business catalogue, anything. Paste the links.
   This becomes the `sameAs` list, which is how an AI model confirms the
   business is real rather than a page someone made up.
   -> 

8. **Which towns do you actually serve?**
   Only Nagercoil is confirmed. Do you install in Kanyakumari,
   Marthandam, Colachel, Thuckalay, Thiruvananthapuram, elsewhere? Name
   only the real ones. This drives every "near me" and "in [town]" answer.
   -> 

9. **Steel Doors and Windows page content**
   This page is nearly empty, so no AI can cite it. Which do you make:
   grills, gates, security doors, fabricated windows, railings, shutters?
   Plus material, thickness, finish, rate if there is one, turnaround.
   -> 

10. **Laser Cutting page content**
    Same problem, nearly empty. Materials cut, thickness range, maximum
    sheet size, machine make and wattage, tolerance, turnaround, minimum
    order, rate basis (per cut, per hour, per sheet).
    -> 

11. **uPVC profile brand name**
    You already told me this is the number one question customers ask on
    the phone. Publishing the answer plainly is the highest value AEO
    move available on that page.
    -> 

12. **Rates for anything besides uPVC**
    uPVC is published at Rs 330/sq ft, which is a strong citable fact
    most competitors hide. Steel, clamps, laser cutting: is there a
    starting rate or a range you are willing to publish?
    -> 

13. **GSTIN** (and any other registration number)
    Goes into schema as a verification signal, and it is a real trust
    marker for wholesale buyers.
    -> 

14. **Logo file**, square, high resolution, PNG or SVG
    Used for the Organization schema logo and the social share image.
    Note: the favicon is still Astro's default rocket icon.
    -> 

15. **Languages you do business in** (Tamil, English, Malayalam?)
    -> 

16. **Payment methods accepted**, and whether you offer EMI or staged payment
    -> 

---

## Tier 3, the AEO content engine

This is the part that actually gets you quoted. Everything above makes
the site machine-readable; this makes it worth quoting.

17. **The real questions customers ask you on the phone, 15 to 25 of them**
    Exactly as they ask them, in their words, plus your honest answer.
    Do not filter out the awkward ones (price, cheaper competitors,
    complaints, warranty edge cases). Those are the highest value
    because nobody else publishes answers to them.
    This is the single most useful thing you can hand me.
    -> 

18. **Your expert answers to the comparison questions**
    - uPVC vs aluminium vs wood, for a Nagercoil house specifically
    - Does sea air and humidity here affect the frame, the hardware, the
      glass? What actually fails first in this climate?
    - 2 track vs 3 track sliding, when does each make sense
    - Which glass for which room
    These are exactly the questions people type into ChatGPT before they
    ever call a supplier. Your answers are unique and cannot be copied.
    -> 

19. **The full installation process, start to finish**
    What happens on day one, measurement, advance payment, fabrication,
    fitting day, who does the finishing, what the customer must prepare.
    -> 

20. **Warranty in writing**
    What the 20 year frame warranty actually covers and excludes, and
    what the 1 year hardware warranty covers. Needed before it can be
    stated as a headline claim anywhere.
    -> 

21. **Clamps wholesale terms**
    Minimum order quantity, price break slabs, lead time, how far you
    deliver, packaging. Bangalore is confirmed, where else?
    -> 

---

## Tier 4, authority and polish

22. **Mr. A. Iyappan, founder details**
    Years in the trade, background, a photo, anything on record. A named,
    described human behind the business is a real E-E-A-T signal and most
    local competitors have none.
    -> 

23. **Numbers you can stand behind**
    Windows installed, projects completed, apartments supplied, square
    feet fabricated, repeat customers. Only real figures.
    -> 

24. **Notable clients or projects**, if any can be named publicly
    Apartment builders, contractors, institutions.
    -> 

25. **Certifications, dealer authorizations, brand partnerships, awards,
    press coverage, local newspaper mentions**
    -> 

26. **Captions for the 21 gallery photos**
    Even rough ones: town, product type, year. "Sliding windows, 2 track,
    Vadasery, 2024" turns a decorative photo grid into local proof that
    both Google and AI models can read.
    -> 

---

## What I will build once I have Tier 1 and 2

Technical layer:
- `site` URL in the Astro config, canonical tag on every page
- Full JSON-LD graph: Organization, LocalBusiness (HomeAndConstruction
  Business), Person for the founder, Product/Offer per product page,
  FAQPage, BreadcrumbList, WebSite, ImageObject, all cross linked by
  `@id` so the whole site reads as one entity, not eight loose pages
- robots.txt with AI crawlers explicitly allowed (GPTBot, ClaudeBot,
  PerplexityBot, Google-Extended and the rest), plus sitemap reference
- sitemap.xml, generated at build
- llms.txt and llms-full.txt, a plain text brief written for AI crawlers
- Open Graph and Twitter card tags, real share image
- Per page title and meta description rewritten around real search
  language instead of the current generic ones

Content layer:
- Answer-first structure: every page opens with a direct, quotable answer
  before the sales copy
- Question shaped headings that match how people actually search
- The FAQ expanded from 6 to the full set from item 17, marked up as
  FAQPage so it can win featured snippets and AI Overviews
- A comparison page (uPVC vs aluminium vs wood for coastal Tamil Nadu),
  which is the highest intent query in this category and currently has no
  good local answer anywhere
- A plain, factual, heavily structured "about" or spec summary block that
  gives an AI model everything it needs in one place: who, where, since
  when, what, at what rate, with what warranty, serving which towns

Off site, your homework, not code:
- Google Business Profile fully filled out with services, photos, hours,
  and a Q&A section you seed yourself
- The same name, address, and phone, character for character identical,
  on every listing site. Inconsistent NAP is the most common reason a
  local business gets ignored by AI answers.

---

## Honest note on what this can and cannot do

Getting recommended by ChatGPT or Gemini for "best uPVC windows in
Nagercoil" is mostly won off site, through consistent listings, real
reviews, and being mentioned on pages that are not your own. What I build
here is the foundation that makes those signals resolve to you correctly.
Expect weeks to months, not days, and expect Tier 3 content to matter
more than any amount of markup.
