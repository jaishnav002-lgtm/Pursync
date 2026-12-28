# Pursync website: full guide

This guide covers the Pursync website: what each page holds, the brand rules, how the code is organised, how to make changes, and which decisions have already been made. Please read it before you change anything.

Live site: https://pursync.pages.dev (Cloudflare Pages)
Last updated: 18 December 2026 (includes the phone-number removal and the mobile call-steps timeline)

---

## 1. About the company and the site

**Pursync Technologies Private Limited** is an **AI solutions company** based in Hyderabad. The site presents it as globally oriented: it works with businesses and public offices across industries and markets, so avoid Hyderabad-only wording in marketing text.

- The **AI call receptionist** is the main product. It answers phone lines, handles routine requests on the call, and passes the rest to a person.
- **Enterprise IT** is the second offering: AI-led IT services (LLMs, RAG, machine learning) plus cloud, networks and security.
- The call receptionist is **one of** Pursync's AI solutions. The site should never read as if Pursync makes only one product, or only a helpline.

The site is a **dark, red-gradient, animated** website. It works on desktop and on phones.

---

## 2. Rules that must be kept

These were decided by the Pursync team. Don't change them without asking.

### Content
- **No customer numbers or performance statistics.** Pursync has no customers yet, so there are no "X calls handled", "Y% faster" or similar claims. Charts that show shapes are labelled "Illustration, not real data".
- **No pricing** anywhere.
- **No upcoming products** or promises about future features.
- **Careers must not mislead.** There are no openings, and the page says so. Don't add job posts unless there is a real opening.
- **Keep the "Without Pursync / With Pursync" section** on the home page.
- **Home page call demo:** the call is from "Pursync" ("Hello, this is Pursync, an automated assistant…"), not from a city helpline. The Use cases page keeps its own examples (municipal services and others).
- **Few contact buttons.** The team asked to remove repeated "Book a demo" / "Contact" buttons and the "Let's talk" sections at the bottom of pages. Pages have no contact buttons of their own: "Try a call" and "Book a demo" are in the header (in a bar at the bottom of the screen on phones). Don't add them back.
- **No phone number on the site.** Contact is by email only.

### Look and feel
- **Do not remove or change the animations, images or visual effects.** That includes the scroll-driven call on the home page, its sound, the gradients and the glow effects.
- **Brand colour: red `#D52728`.** The old blue and cyan are retired. The only blue on the site is in the ISO certificate badges, which keep their official look.
- **Logo:** use the original logo file (`assets/img/pursync-logo.svg`). Never redraw or retype the letters.
- **Logo mark and icon colours:** a **black background** with the mark in **white and red**, as in the site header. Not all white, and not black on red. This applies to the favicon, the phone home-screen icon and the WhatsApp/LinkedIn share image.
- **Photos of people:** never edit the person. Only the background may be changed.
- **Headings on one line on laptops.** Section headings use the full width, with any side text placed below them. Long headings are split by sentence with `<br>`, and no heading leaves a single word alone on its last line (`text-wrap: balance`). Keep new headings short enough to fit on one line.
- The text "Pursync gets it done." and similar key lines use the red gradient (`<span class="glow">…</span>`).

---

## 3. Pages

The pages are built from `_src/pages/`. The menu is **Product · Use cases · Enterprise IT · Trust · Company ▾**.

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | Hero with "Play a call, with sound". A scroll-driven call that plays step by step (sound is optional and uses the browser's voice). The Without/With Pursync comparison. |
| Product | `product.html` | The AI call receptionist: how it works, languages, rules, deployment. |
| Use cases | `use-cases.html` | An outcome strip, a **"Browse every industry" section with 64 clickable industry cards**, a search box and category filter buttons (each card opens its industry page in the same tab), example calls to listen to, the rules demo and a comparison table. The "Rush hour" chart was removed on request. |
| Industry pages (64) | `industry-<name>.html` | One page per industry, all built from the same template: text and buttons ("Get started" → Enquiry, "Book a demo") on the left, a photo on the right; then what Pursync handles, and "You stay in charge". See section 6. |
| Enterprise IT | `enterprise.html` | AI-led IT: an AI section (LLMs, RAG, ML…), tools table, IT services. |
| Trust | `trust.html` | Data handling and security. The "Responsible disclosure" section and the footer's "Report a security issue" link were removed on request. |
| Certifications | `certifications.html` | ISO/IEC 27001:2022 and ISO 9001:2015. Reached from the footer badges and from Trust. It is not in the menu. |
| Company › Careers | `careers.html` | "We have no openings right now." and the hr@pursync.in address. |
| Company › About | `company.html` | The company intro, followed by "Build AI that people actually use." (bold, same font and size as the text under it), then Vision and Mission. Below that, the leadership (Sudhanjali Rayala first, then Sitaramraju Anisetti) and "What we work on" (four areas). |
| Company › Contact us | `contact.html` | Head office address and hr@pursync.in. |
| Company › Enquiry | `enquiry.html` | Form: name, mobile, email, purpose. Goes to hr@pursync.in. |
| Book a demo | `demo.html` | Demo form with three choices. Goes to **sales@pursync.in**. |
| Privacy | `privacy.html` | Privacy notice and accessibility. |
| 404 | `404.html` | Page not found. |

The Company sub-tabs each show only their own content.

The "Public sector" and "Leadership" pages were removed. `_redirects` sends their old links to the home page and the About page.

---

## 4. Contact details used on the site

- Footer tagline: "AI-powered solutions for every sector" (it replaced "AI solutions for public offices and businesses").
- Address (footer): Sai Nirmansh Hi-Dreams, Pragathi Nagar, Hyderabad, Telangana 500090. The Contact us page and the privacy notice still give the full address with Flat 202.
- hr@pursync.in: Contact us, Enquiry form, Careers
- sales@pursync.in: Book a demo form
- privacy@pursync.in: Privacy notice

**Open question:** the certificates spell the address "Sai Nirmans" and "Pragati Nagar", but the site says "Sai Nirmansh" and "Pragathi Nagar". Confirm which spelling is correct.

---

## 5. How the code is organised

The site is plain HTML, one CSS file and one JavaScript file. There is no framework and nothing to install apart from **Python 3**.

```
site/
  WEBSITE-GUIDE.md              this file
  README.md                     short technical notes
  _redirects                    old links → new pages (Cloudflare)
  index.html, product.html, …   BUILT pages (don't edit these: they are overwritten)
  sitemap.xml, robots.txt       built
  assets/
    css/site.css                all styles; colours and fonts at the top (:root)
    js/site.js                  all interactivity (see below)
    img/
      pursync-logo.svg          the original logo (do not redraw)
      favicon.svg               icon: black tile, white + red mark
      favicon-32.png            small icon
      apple-touch-icon.png      phone home-screen icon
      share.jpg                 1200×630 preview for WhatsApp, LinkedIn etc.
      team/leader-1.jpg, leader-2.jpg   leader photos
      industries/*.jpg          one photo per industry page (CC0, see section 9)
  _src/
    build.py                    builds every page: shared header, menu, footer, meta tags
    pages/*.html                PAGE CONTENT: edit these
    leadership.json             leaders' names, titles, photos, LinkedIn, bios
    industries.json             the 64 industries: card text, page text, category, photo
    industry-template.html      the layout shared by every industry page
```

### What `build.py` does
- It wraps each file in `_src/pages/` with the shared `<head>`, header (logo, menu, "Try a call", "Book a demo") and footer (address, links, ISO badges).
- It reads the comment at the top of each page file:
  ```
  <!--
  title: Careers · Pursync          ← browser tab title
  description: …                    ← search/share description
  nav: company                      ← which menu item is highlighted
  sub: careers                      ← which Company sub-tab is highlighted
  -->
  ```
- It replaces these placeholders: `{{SUBNAV}}` (the Company sub-tabs), `{{LEADERS}}` (the cards from `leadership.json`), `{{BADGE_27001}}` and `{{BADGE_9001}}` (the ISO badges).
- It writes `sitemap.xml` and `robots.txt`.
- At the top are `NAV` (the main menu), `COMPANY` (the sub-tabs) and `SITE` (the main web address, currently `https://pursync.pages.dev`; change it to `https://pursync.in` once that domain points to this site).

### What `site.js` does (sections are marked in the file)
- Header turns solid on scroll; mobile menu
- Reveal-on-scroll animations (elements with class `reveal`)
- Pointer glow on cards
- Hero live call card
- Call simulator / replay with tabs (Product, Use cases)
- Call path diagram
- Without vs With Pursync call queue (canvas animation)
- Rules playground
- Deployment switcher
- **Scroll story**: the home page call, step by step, with optional sound (browser speech; recorded MP3s can be used instead, see the comment in the code)
- Language rotator, masking demo, tabs
- Rush hour explorer (illustration only)
- Contact forms (validation, then opens the visitor's email app)
- Footer year

### Colours and fonts (top of `site.css`)
`--brand #D52728` (Pursync red), `--bright #FF7B7B` (light red for links and headings), `--bg #0C0C10` (page background).
`--sel` is deliberately **solid**, not see-through: it sits behind dropdown menus. Making it transparent brings back an old bug.
Fonts: Archivo (headings), IBM Plex Sans (text), IBM Plex Mono (small labels).

---

## 6. Making a change

1. Edit the page in `site/_src/pages/`. For the header, menu or footer, edit `site/_src/build.py`. For styles, edit `site/assets/css/site.css`.
2. Build:
   ```
   cd site
   python3 _src/build.py
   ```
3. Preview:
   ```
   python3 -m http.server 8000
   ```
   Open http://localhost:8000. Check it on desktop **and** at phone width (browser dev tools, about 390 px wide).
4. Before sending it back, check:
   - no page scrolls sideways on a phone
   - dropdown menus are not see-through
   - the home page call still plays, with and without sound
   - no numbers, prices or job posts have been added (see section 2)

### Common edits
- **Change or add an industry:** edit `_src/industries.json`. Each entry has the card text (`name`, `card`, `list`), the page text (`heading`, `intro`, three `handles`), an icon name and a `photo` file in `assets/img/industries/`. The page layout is `_src/industry-template.html`, shared by all of them. Rebuild: the Use cases cards and the pages update together. New icons go in `ICONS` in `build.py`. Each entry also has a `category` key (for example `home`, `medical`, `transport`). The filter buttons and their labels come from `CATEGORIES` in `build.py`, and only categories that have at least one industry get a button. The search and filter script is the "use cases: industry search and category filter" section of `site.js`.
- **Change a leader's details or photo:** edit `_src/leadership.json`; the cards appear in the order of the file. Put photos in `assets/img/team/`. Rebuild.
- **Add a page:** create `_src/pages/newpage.html` with the comment block at the top, add it to `NAV` or `COMPANY` in `build.py` if it should be in the menu, and rebuild.
- **Change the share preview image:** replace `assets/img/share.jpg` (1200×630, black background, logo in white + red), then raise the `?v=` number for `share.jpg` in `build.py` so WhatsApp and browsers fetch the new one. Do the same for the favicon (`?v=`).
- **Make the forms deliver directly** (instead of opening the email app): sign up with a form service (Formspree, Basin, Web3Forms…). Add `data-endpoint="https://…"` to the `<form>` in `demo.html` / `enquiry.html` and rebuild. See README.md.

---

## 7. Publishing

The site is hosted on **Cloudflare Pages**, project `pursync`. Only people with access to the Pursync Cloudflare account can publish.

**If you don't have access:** send the edited `site` folder back to the Pursync team, and they will publish it.

**If you have access**, run this from the folder that contains `site/`:
```
rm -rf deploy && mkdir deploy && cp site/*.html site/sitemap.xml site/robots.txt site/_redirects deploy/ && cp -R site/assets deploy/
npx wrangler pages deploy deploy --project-name pursync --branch main
```
- Do not upload `_src/`, `README.md` or this guide.
- Always include `_redirects`.
- The new version can take up to half a minute to appear.
- The Cloudflare account has other projects on it. Only touch `pursync`.

**Domain:** https://pursync.in currently shows a **different, older** Pursync website on another server. Until the domain is moved to Cloudflare, share the `pursync.pages.dev` link.

**WhatsApp previews** are cached by WhatsApp. After changing the preview image, share the link with something added, such as `https://pursync.pages.dev/?v=3`, to get a fresh preview.

---

## 8. Still open (waiting on the Pursync team)

- Official vision and mission wording (the current text is a draft)
- Final leadership designations, bios and LinkedIn links (the current bios are general placeholders)
- Confirmation that the team can deliver everything listed on the Enterprise IT AI section
- Make sure hr@, sales@ and privacy@pursync.in all receive mail
- Whether to use a form service so enquiries arrive directly
- The address spelling (see section 4)
- When to move pursync.in to this site (then change `SITE` in `build.py`)
- The privacy notice should be reviewed by a legal adviser
- ISO surveillance audits are due by 7 August 2027 and 7 August 2028

---

## 9. Photo sources (industry pages)

All 64 photos in `assets/img/industries/` are free for commercial use, with no attribution required. All but one are from Burst (Shopify's free stock library, Burst licence). One (`utilities.jpg`) is from StockSnap (CC0, public domain). They were cropped to squares and compressed. They are stored on the site itself, not loaded from those services.

| File | Source and licence | Original |
|---|---|---|
| `civic.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/an-expanse-of-city |
| `hospitals.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/doctor-and-patient-in-a-doctor-s-office |
| `utilities.jpg` | StockSnap, CC0 (via Openverse) | https://stocksnap.io/photo/electrician-electricity-5OFPE51CY7 |
| `colleges.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/students-learn-in-sound-booth |
| `government.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/business-sales-meeting |
| `it.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/helping-senior-on-computer |
| `legal.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/judge-gavel-and-law-books |
| `finance.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/student-using-calculator |
| `realestate.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/house-with-garage |
| `home.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/handymans-apron |
| `automotive.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/classic-car-speedometer |
| `retail.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/a-man-in-denim-apron-smiles-for-the-camera |
| `accounting-bookkeeping.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/businessman-uses-calculator |
| `architects.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/pointing-to-blueprints |
| `auto-repair.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/polished-vintage-car |
| `carpentry.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/woodworker-using-handsaw-in-workshop |
| `chiropractic.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/massage-therapist-working |
| `cleaning.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/holding-bucket-of-cleaning-supplies |
| `construction.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/worker-on-construction-site |
| `contractors.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/construction-worker-holding-blueprints |
| `couriers-delivery.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/receiving-shipping-box |
| `dance-studios.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/dance-class-in-studio |
| `daycare.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/toddler-hands-playing-with-colorful-blocks |
| `education-enrichment.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/woman-teaching-group |
| `electricians.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/spools-of-red-white-and-blue-wire |
| `event-planners.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/table-set-for-a-dining-event-with-wine-glasses |
| `financial-lenders.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/getting-business-finances-in-order |
| `floor-installers.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/wooden-effect-tiles |
| `florists.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/florist-display-through-glass-window |
| `furniture-repair.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/woodworking-tools-laid-out-on-wood |
| `painters.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/paint-cans |
| `home-inspectors.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/bungalow-house-exterior |
| `hvac.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/singular-air-conditioner-unit |
| `insurance-agents.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/business-women-handshake |
| `interior-design.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/grey-and-gold-living-room-interior-design |
| `it-msp.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/network-server-switches |
| `landscaping.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/person-pushing-lawn-mower |
| `locksmiths.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/key-in-hand-unlocking-door |
| `marketing-design.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/coworkers-brainstorming |
| `media-entertainment.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/a-movie-clapper-board-film-roll-and-sprocket-wheel |
| `mortgage-brokers.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/housing-loan |
| `movers.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/boxes-in-the-process-of-being-packed |
| `music-teachers.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/sitting-in-front-of-a-piano-keyboard |
| `nanny-childcare.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/learning-to-read-with-mom |
| `notary.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/writing-in-notebook-at-desk |
| `party-rentals.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/party-decorations |
| `pest-control.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/suburban-neighborhood-in-the-evening |
| `photography.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/photographer-holding-camera |
| `plumbing.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/bathroom-sink-faucet |
| `pool-services.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/rain-falls-on-clean-pool-and-deck |
| `print-shops.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/shipping-labels |
| `public-relations.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/woman-adjusts-microphone |
| `refinishing.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/wood-curls-on-a-hand-plane |
| `roofing.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/old-shingles |
| `social-media-marketing.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/social-media-on-cell-phone |
| `software-saas.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/developer-team-coding-javascript |
| `solar-energy.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/wind-turbine-s-used-to-create-energy |
| `staffing-agencies.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/group-job-interview |
| `taxi-services.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/new-york-city-yellow-taxi |
| `travel-agencies.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/travel-flatlay |
| `trucking-logistics.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/shipping-containers-in-yard |
| `tutoring.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/study-group |
| `veterinary.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/pet-and-owner-on-fall-walk |
| `wedding-planning.jpg` | Burst (Shopify), free licence | https://www.shopify.com/stock-photos/photos/a-wedding-venue-under-the-tent |

**To replace one:** put a new photo in `assets/img/industries/` (square, about 1200 × 1200 px, JPEG under 300 KB), set its `photo` and `alt` in `_src/industries.json`, and rebuild. Don't use the same photo on two industry pages.

Some photos are stand-ins, because Burst had no suitable free photo of the trade itself: `automotive.jpg` and `auto-repair.jpg` (cars, not a technician at work), `electricians.jpg` (wire spools), `plumbing.jpg` (a tap), `painters.jpg` (paint tins), `pest-control.jpg` (homes at dusk), `print-shops.jpg` (printed labels), `solar-energy.jpg` (a wind turbine, not solar panels), `veterinary.jpg` (a dog on a walk, not a clinic), `notary.jpg` (writing at a desk) and `roofing.jpg` (shingles, no roofer). Replace them when better photos are available.
