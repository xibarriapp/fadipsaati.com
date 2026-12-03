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
  optional `summary` (Role / Context / Status / Success measure), and `blocks[]`.
  Order in `content/site.json` = order on the site (the old site's order).
- **Every image of the old site is shown, in the old order.** None are hidden.
- Embeds are shown **inside the page** (iframes), never as a link out: Vimeo (TopSpin) and the
  Figma prototype (OQtima).

## Tags

Fixed set: **UX/UI Design, Illustration, Graphic Design, Branding.** (The old site's other
labels were merged or removed at the Author's request.) Tag names are not translated.

## URLs

- Projects page: `/projects/`. Project pages: `/projects/<slug>/`. **Slugs are kept from the old site.**
- Old root-level URLs (`/makfero`, …) and `/work`, `/work/*` redirect with **301** to
  `/projects/…` (`public/_redirects`).
- Canonical host: `fadipsaati.com` (no `www`; the Worker sends `www` → 301 to apex).

## Languages

- Locales: **English (default), Castellano, Català, Français, Português (Brasil), Italiano**
  (`en`, `es`, `ca`, `fr`, `pt`, `it`). The switcher lists them in that order, with native names.
- English at the root (`/projects/makfero/`); others prefixed (`/fr/projects/makfero/`). Slugs are NOT translated.
- On `/`, the Worker redirects to the Visitor's browser language (`Accept-Language`) if supported.
  A choice made with the language switcher is stored in a functional cookie `lang` and wins over the browser.
- Translations are written by Claude and reviewed by the Author before publishing.
- **Text inside images is never translated.**

## Contact

- Same as the old site: a **contact form** (Name, Email, Message) plus email, phone and LinkedIn.
- The form posts to the Worker (`/api/contact`), which sends an email via Resend to the Author.
- Until `RESEND_API_KEY` is set, the form shows a clear "not available, write to …" message
  with the Author's email (decided at launch, 2026-12-03).

## Analytics & privacy

- Cloudflare Web Analytics (cookieless). No cookie banner needed.
- Only cookie: `lang` (functional, language preference). Theme preference in `localStorage`.
