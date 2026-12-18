# Pursync website: full guide

This guide covers the Pursync website: what each page holds, the brand rules, how the code is organised, how to make changes, and which decisions have already been made. Please read it before you change anything.

Live site: https://pursync.pages.dev (Cloudflare Pages)
Last updated: 18 December 2026 (includes the phone-number removal and the mobile call-steps timeline)

---

## 1. About the company and the site

**Pursync Technologies Private Limited** is an **AI solutions company** in Hyderabad. It works with public offices and businesses.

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
| Use cases | `use-cases.html` | Example calls to listen to, an outcome strip, a "rush hour" chart (illustration only), and a comparison table. |
| Enterprise IT | `enterprise.html` | AI-led IT: an AI section (LLMs, RAG, ML…), tools table, IT services. |
| Trust | `trust.html` | Data handling, security, responsible disclosure (security@pursync.in). |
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

- Address: Flat 202, Sai Nirmansh Hi-Dreams, Pragathi Nagar, Hyderabad, Telangana 500090
- hr@pursync.in: Contact us, Enquiry form, Careers
- sales@pursync.in: Book a demo form
- security@pursync.in: Trust page (security issues)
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
  _src/
    build.py                    builds every page: shared header, menu, footer, meta tags
    pages/*.html                PAGE CONTENT: edit these
    leadership.json             leaders' names, titles, photos, LinkedIn, bios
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
- Make sure hr@, sales@, security@ and privacy@pursync.in all receive mail
- Whether to use a form service so enquiries arrive directly
- The address spelling (see section 4)
- When to move pursync.in to this site (then change `SITE` in `build.py`)
- The privacy notice should be reviewed by a legal adviser
- ISO surveillance audits are due by 7 August 2027 and 7 August 2028
