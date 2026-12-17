# Domain decisions

Decisions about *what* the Portfolio contains and how it is organised. Terms: see
[glossary.md](glossary.md).

## Scope

- **Migration, not redesign of content.** Texts, Projects, order and images are exactly
  those of the old Adobe Portfolio site (scanned into [`migration/scan.json`](../migration/scan.json)).
  What changes: design, languages, URLs, hosting.
  One agreed exception: the Exwalt Project has 6 extra **Brand guidelines** boards, generated in
  exwalt.com's own style at the Author's request.
- Pages: **Home**, **Projects page** (all Projects), **Project** (one per Project), **About**, **Contact**, 404.
- 14 Projects, in the old site's order (see `homeOrder` in `scan.json`).

## Projects and Case studies

- Every piece is a **Project**. A **Case study** is a Project with `kind: 'case'`.
- Current Case studies: `xibarri-uxui-case-study`, `oqtima-portal-uxui-design`.
- Case studies use the same page layout as other Projects, with a "Case study" label and a Summary.
- A Project has: `slug`, `title`, `sub`, `kind`, `tags[]`, `cover`, `focus` (cover crop),
  optional `summary` (Role / Context / Status / Success measure), `seo` (search description, ≤160
  characters, translated through `tr`) and `blocks[]`. Image `alt` texts say what each image shows.
  Order in `content/site.json` = order on the Projects page (the old site's order).
  Home picks its own lists by slug: `heroSlides` (hero slider, 5) and `selectedWork` (Selected work, 4).
- **Every image of the old site is shown, in the old order.** None are hidden.
- Embeds are shown **inside the page** (iframes), never as a link out: Vimeo (TopSpin) and the
  Figma prototype (OQtima).
- Block kinds: `img`, `grid` (optional `ratio`, e.g. `"4/5"`, crops every tile to one shape like an
  Instagram feed), `text`, `head` (a brand/part heading, optional `note` such as `@account`), `link`,
  `embed`, `video` (self-hosted MP4 + poster, with sound and controls), `instagram` (official Instagram post
  embeds by shortcode: carousels and reels work as on Instagram).
- **Social Media** (`social-media`, added 2026-12-14, not from the old site): Cafler, Cukies World and
  La Unión Femenina Manises from Fadi's Behance "Social Media Portfolio" (images + 3 Cafler videos), and
  Instagram posts as official embeds: 9 design posts of @xibarrii (the 7 latest, then Orgull and Sant Jordi instead of 2 photo posts) and 6 of @learnwithoqtima (no reels, which
  Fadi didn't make, and not the Diversification post) (list taken 2026-12-14;
  update the shortcodes in `site.json` by hand).

## Tags

Fixed set: **UX/UI Design, Illustration, Graphic Design, Branding.** (Social Media was a Tag for one day;
2026-12-15 the Social Media project moved to Graphic Design + Illustration.) (The old site's other
labels were merged or removed at the Author's request.) Tag names are not translated.

## URLs

- Projects page: `/projects/`. Project pages: `/projects/<slug>/`. **Slugs are kept from the old site.**
- Old root-level URLs (`/makfero`, …) and `/work`, `/work/<slug>` redirect to `/projects/…`
  through small redirect pages (GitHub Pages has no server redirects).
- Canonical host: `fadipsaati.com` (no `www`; GitHub Pages sends `www` to the apex).

## Languages

- Locales: **English (default), Castellano, Català, Français, Português (Brasil), Italiano**
  (`en`, `es`, `ca`, `fr`, `pt`, `it`). The switcher lists them in that order, with native names.
- English at the root (`/projects/makfero/`); others prefixed (`/fr/projects/makfero/`). Slugs are NOT translated.
- On every English page, a tiny script sends the Visitor to the same page in their browser language
  if it is one of ours (e.g. `/projects/makfero/` → `/es/projects/makfero/`).
  A choice made with the language switcher is stored in a functional cookie `lang` and wins over the browser.
- Translations are written by Claude and reviewed by the Author before publishing.
- **Text inside images is never translated.**

## Experience

- The About page lists **Experience**: the 4 most recent roles from Fadi's LinkedIn (copied 2026-12-14),
  in `content/site.json` → `experience` (company, start/end `YYYY-MM`, end `null` = current role shown as “Present”, type, mode, role and bullet points per
  language). Dates are formatted per language by the build. Update it by hand when LinkedIn changes.

- About page extras in `content/site.json`: `bring` (4 strengths, title + text per language), `skills` (per
  language), `tools` (not translated), `languages` (ISO code + level native/fluent/basic; names come from
  `Intl.DisplayNames` in the page language, or an explicit `name` where Intl has none, e.g. Western Armenian),
  `education`, `volunteering` and `human` (casteller photo + text for the Off the screen part). Experience lists 7 roles (LinkedIn roles minus the Concept Artist positions, removed 2026-12-17); the
  bullet points and type/mode follow Fadi's 2026 CV where it has them, dates follow LinkedIn.
- `earlier` = the CV's "Earlier experience 2015–2021" line, shown under Experience.
- **CV download**: `cv` points to `/cv/Fadi-Pierre-Saati-CV-2026-EN.pdf`. The buttons (under the About photo and
  beside the Résumé title) appear only when that file is in `public/`. It is **not committed** yet: the PDF holds
  Fadi's email and phone, and publishing it waits for his explicit OK.

## Contact

- Same as the old site: a **contact form** (Name, Email, Message) plus email, phone and LinkedIn.
- GitHub Pages has no server, so **Send opens the Visitor's email app** with the Author's address,
  a subject and the message already filled in. The email address is also shown as text.

## Analytics & privacy

- No analytics for now (GitHub Pages has none built in). No cookie banner needed.
- Only cookie: `lang` (functional, language preference). Theme preference in `localStorage`.
