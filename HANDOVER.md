# HANDOVER: read this first

**Any AI or person working on this project: read this file before you run, change or explain anything.** Then read `CLAUDE.md` (code rules) and `DESIGN.md` (look and motion). If `HANDOVER-PRIVATE.md` exists on this computer, read it too: it holds account names and the domain owner. Do not ask Rasik to explain what is already written here.

Last updated: 2 January 2027.

## Where we are in one minute

- Client: **Sun Industries**, Nagercoil, Tamil Nadu. They make uPVC windows, uPVC doors and mosquito mesh. Rasik (a UI/UX designer) builds the site for them.
- The website is **finished and tested**: 6 pages, plain files, no database, no admin panel.
- The client can see it here: **https://sun-industries-upvc.vercel.app** (hidden from Google).
- It is **not live on the client's own domain yet**. https://sunindustriess.in (two s) still opens an old, unfinished WordPress shop.
- Plan: put the new site on **Cloudflare's free hosting** and point the domain at it, so the client pays only for the domain each year.
- **We stopped here:** the Cloudflare account exists, but its email address is not verified, so Cloudflare does not allow an upload yet. Nothing has been uploaded.
- The code is saved on GitHub (see "Code and Git").

## What to do next, in this order

Tick these off here as they are done.

- [ ] **1. Verify the Cloudflare email.** The client opens the inbox of the account's email and clicks the link from Cloudflare (check Spam; use "Resend email" on the Cloudflare page if needed).
- [ ] **2. Upload the site.** dash.cloudflare.com > Workers & Pages > create a **Pages** project (not a Worker) > upload files > name `sun-industries` > choose `cloudflare-upload.zip` from this folder > Deploy. If the zip is missing or the site changed, make it again (see "Make the upload zip").
- [ ] **3. Check the free `.pages.dev` address** it gives: all 6 pages, one old link such as `/shop/`, the call and WhatsApp buttons, on a real phone too.
- [ ] **4. Get the client's yes** to replace the old website, and her answers to "Still missing".
- [ ] **5. Add the domain in Cloudflare:** add `sunindustriess.in` on the **Free** plan. Cloudflare then shows two nameservers. Write them down.
- [ ] **6. Save a copy of the old website** to a computer: files and database from DirectAdmin. Its disk is nearly full (480 of 500 MB), so a full backup does not fit on the hosting itself.
- [ ] **7. Change the nameservers.** The company that holds the domain replaces `ns5.999servers.com` and `ns6.999servers.com` with Cloudflare's two. This is the moment the new site goes live. Do not do it before steps 2 to 6.
- [ ] **8. Connect the domain to the project:** Pages project > Custom domains > add `sunindustriess.in` and `www.sunindustriess.in`; send www to the plain address.
- [ ] **9. Check the real address:** https works, all pages open, old links go to the right page, `https://sunindustriess.in/robots.txt` and `/sitemap.xml` open.
- [ ] **10. Tell Google:** add the domain in Google Search Console, send the sitemap, and put the website address on the Google Business listing.
- [ ] **11. Afterwards:** move the domain into the client's name, invite Rasik as a member of the Cloudflare account, and only then let the old hosting end. Any `@sunindustriess.in` email ends with it (on 2 January 2027 there was only the unused default mailbox).

If the domain's holder is slow or refuses: buy a new domain in the client's own name, change `SITE_URL` in `astro.config.mjs`, rebuild, and use that one.

### How the pieces connect

```
Visitor types sunindustriess.in
  -> the domain's nameservers say where its settings are   (today: old hosting; later: Cloudflare)
  -> Cloudflare opens our Pages project                    (the uploaded zip)
  -> plain files: no WordPress, no DirectAdmin, no database
```

What is not needed any more after launch: DirectAdmin, WordPress, hosting email, databases. Vercel is only for the client's review link; its free plan is not allowed for a business site.

## Still missing

| What | Needed for launch? | Where it goes |
|---|---|---|
| Client's yes to replace the old site | **Yes** | - |
| "From ₹330 per sq ft" is OK for doors too | **Yes** | `src/content/specs/upvc.json` |
| New showroom address | If it is open | `src/content/offices.json` |
| uPVC profile brand, exact spelling | No | `profileBrand` in `src/content/specs/upvc.json` |
| Google reviews (client allowed it) | No | `src/content/reviews.json`, real ones only, word for word |
| Are the 3D sliding window, ventilator and mesh like hers? | No | `src/scripts/joinery.ts` |
| More photos of finished work | No | `src/assets/gallery/` |
| Old website photos: confirm they are her own work | No | `src/assets/gallery/` (useful uPVC ones: white double door, sliding window, ventilator, fixed double door) |
| Web3Forms key (enquiries by email too) | No, the form opens WhatsApp without it | `.env`, `PUBLIC_WEB3FORMS_KEY` |
| Test on a real phone | **Yes** | So far only a desktop browser at phone sizes |

Message for the client, ready to send:

```
Hi, your new website is ready: https://sun-industries-upvc.vercel.app

Can we replace the old one at sunindustriess.in with it? We will keep a copy of the old one.

Please also check:
1. Is "from ₹330 per sq ft" correct for doors too?
2. What is the address of your new showroom?
3. Please open the email from Cloudflare and click the link to confirm.
```

## What we did

1. **Pitch site** (2026): several products. The client chose Plan 1: 6 pages, no editing, no backend.
2. **Cut to what they sell:** uPVC windows, uPVC doors, mosquito mesh. Facts come from the client's form answers (`CLIENT-FORM.md`).
3. **SEO and AI search basics:** titles, sitemap, robots, structured data, FAQ, `llms.txt`.
4. **Client's logo and colours**, three districts (Kanyakumari, Tirunelveli, Thoothukudi), three phone numbers, price calculator, WhatsApp enquiry.
5. **Home as a 3D walk:** scrolling opens the French doors and passes one window at a time, drawn in the browser with our own code (WebGL2, no library).
6. **Whole site matched to the walk:** 3D models of every type, a live "size your window" planner, 3D page tops. Restore point before this: git tag `Full-website-change`.
7. **Last door rebuilt:** it opens onto the planner's window in a blue room, which settles into the planner. Slow stops removed.
8. **2 January 2027, launch work:** looked through DirectAdmin and the domain record (nothing changed there), chose Cloudflare, set the site's address to `https://sunindustriess.in`, added `public/_headers` and `public/_redirects` (old shop links go to our pages; `pages.dev` copies are hidden from Google), made `cloudflare-upload.zip`. Tested on a local Cloudflare server: 347 files identical, all pages and old links correct.

More detail by date: `PROJECT-STATUS.md`.

## Code and Git

- Folder: `D:\Moved from C\CLAUDE PRO\Sun Industries`. The folder `D:\01 Work\Client Projects\Sun indusrties` has only old material; **do not build from it**.
- Branch `plan1-structure`. Push to the remote **`personal`**; `origin` refuses us (403). The repo is **public**: no passwords, private emails, form links or `HANDOVER-PRIVATE.md` in it.
- Everything up to 2 January 2027 is committed and pushed to `personal`, with the restore tag `Full-website-change`. Commit and push later work only when Rasik says so. Not on GitHub: `HANDOVER-PRIVATE.md` and `cloudflare-upload.zip` (copy the first by hand to a new computer; the second can be made again).

### Run and check

```powershell
npm install
npm run dev      # http://localhost:4321
npm run check    # types, build and site check; must pass before any upload
```

After changing the home walk, also test it in real Chrome. Start `npm run preview -- --port 4322`, wait until it answers, make a temporary folder (`OUT`), and run these **one at a time** (running them together makes the smoothness result look worse than it is):

```bash
node scripts/visual/walk.mjs OUT http://localhost:4322/ 9801 1440 900 1 '[0.5,0.97]' walk   # pictures at points of the walk
node scripts/visual/smooth.mjs OUT http://localhost:4322/ 9802 390 844                      # slow frames at the last door; usual worst is 42 to 50 ms
node scripts/visual/covered-text.mjs OUT http://localhost:4322/ 9803                         # text covered by something; must be 0
```

Close heavy programs first. On 2 January 2027, with the processor at 100%, the same pages that scored 42 ms in December scored 200 to 900 ms, the live review copy included, so compare with the live copy before blaming the code. Measure once more on a quiet computer before launch.

### Make the upload zip

`npm run build`, then zip **everything inside** `dist` except `.htaccess`, so `index.html`, `_headers` and `_redirects` are at the top of the zip. In Git Bash:

```bash
rm -f cloudflare-upload.zip
(cd dist && /c/Windows/System32/tar.exe -a -cf ../cloudflare-upload.zip --exclude=.htaccess *)
```

Do not use PowerShell's `Compress-Archive`: version 5 writes Windows-style paths that can break the folders.

### Update the review link (Vercel)

By hand, not connected to Git: copy `dist` to a folder named `sun-industries-upvc`, add a `vercel.json` that sends the header `X-Robots-Tag: noindex` for every path, then `npx vercel deploy --prod --yes` there and choose the existing project `sun-industries-upvc`. The live copy is from 29 December 2026; only the site address inside the pages differs from today's build.

### Changing something later

Prices, phones, addresses, reviews and questions are in `src/content/*.json`. Change, run `npm run check`, make the zip, then in the Cloudflare Pages project choose "Create new deployment" and upload it.

## Rules that must not be broken

- uPVC windows, uPVC doors and mosquito mesh **only**. No steel, cutting, clamps or printing.
- Never show **Salem or Hosur** (the client asked). The old website still lists them.
- Never invent a fact, review, number or photo. Leave it out instead. "2006" is the year the business started, not the year they began uPVC.
- No AI or stock photos for real work. 3D models are labelled as models.
- No long dashes (em dashes) in the site's text. No purple. Green only as a small accent and on WhatsApp buttons.
- Must work well on a phone and load fast. Not too premium, too cheap, too techy or too animated. No gadgets, no labels above headings, no fade-ins on scroll.
- The client dislikes long forms: ask few questions, easy to answer on WhatsApp.
- Commit, push, upload, message someone or change the domain or hosting **only when Rasik says so**.
- Never ask for or store the client's passwords. Rasik or the client logs in.
- Write to Rasik in short, simple English.
- Update this file and `PROJECT-STATUS.md` after every real step.
