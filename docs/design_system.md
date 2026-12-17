# Design system

> Status: **approved** — Design direction **01 Eclipsis** (2026-12-03), after many rounds of
> Author feedback on the design canvas. Source of truth in code: `src/styles/site.css`.

## Principles

- **Reference:** the Framer template *Eclipsis*: editorial, large light-weight headlines,
  generous spacing, image-led Project grid.
- **Brand:** colours and logo come from the Author's own identity (orange/rust on warm
  near-black and cream).
- **Images are the hero.** Project pages show every image, full width, one after another,
  in the old site's order. Text never sits on the Author's images (except the hero slider caption,
  over a dark gradient).
- **Accessibility:** WCAG AA contrast in both Themes, visible focus, keyboard-operable menu,
  slider and filters, 44 px touch targets, `prefers-reduced-motion` respected.

## Tokens

| Token | Dark (default) | Light |
|---|---|---|
| `--bg` | `#121110` | `#F2E7DA` |
| `--fg` | `#F2E7DA` | `#121110` |
| `--muted` | `#A89F94` | `#5E554C` |
| `--line` | `#2A2623` | `#D9CCBC` |
| `--surface` | `#1C1A18` | `#EADFD1` |
| `--alt` / `--altfg` (inverted bands) | `#F2E7DA` / `#121110` | `#121110` / `#F2E7DA` |
| `--accent` (buttons, highlights) | `#FF9000` | `#B33B00` |
| `--arrow` (breadcrumbs = the arrow in the logo) | `#F95100` | `#B33B00` |

- **Font:** Metropolis (300–700 + italic), self-hosted in `public/fonts/` (SIL OFL).
  Metropolis has no middle dot (·, needed in Catalan “Il·lustració” and in separators), so our
  WOFF files (TrueType outlines, built from the original OTFs) add one: Metropolis’ own full stop raised
  to half the x-height (2026-12-09). Font URLs carry `?v=2` so browsers fetch the new files.
- **Type scale:** H1 `clamp(48px, 6.7vw, 96px)`, H2 `clamp(40px, 4.45vw, 64px)`,
  H3 `clamp(36px, 3.6vw, 52px)`, body 15–20 px, small 14 px. Tracking −0.02em on headings.
- **Radius:** 12 px for images, cards, buttons and the CTA box (`--r`). Pills (language, tags) 99 px.
- **Layout:** content max 1440 px, 80 px side padding (20 px under 900 px). Breakpoint 900 px.

## Components

- **Header:** sticky, blurred background. Logo (light/dark versions) left, nav centred
  (Projects with count, About, Contact; hover = letter-by-letter **roll** into an accent copy plus an
  accent line drawn underneath; the current page keeps the line), right: language dropdown (globe + code, native names,
  check mark) and a round theme button (sun/moon).
- **Home:** the **Spotlight hero** (2026-12-17, derived from Dribbble web-animation references: Nixtio,
  Kumo, Collusion). Centred title + subtitle whose words blur into focus one by one; soft brand-orange light
  drifting behind; an oversized outlined "Fadi Pierre Saati" wordmark behind the stage. In the centre, one
  `heroSlides` project in a lit frame (20px radius, orange glow) that opens from a small clip on load; slides
  change every 4.5 s with a left-to-right wipe and a slow zoom-out (pauses on hover/focus/hidden tab; off with
  reduced motion). Four other projects (`heroFloats` in site.json) float around the frame as tilted tiles that
  pop in, bob gently and follow the pointer at different depths. Scroll-linked depth: as the page scrolls, the
  frame grows, the tiles drift outward and fade, the title lifts, the wordmark slides. Arrows sit inside the
  frame's edges; ←/→ keys or swipe. Under it: caption (project name + kind — View project, blur cross-fade) and
  progress bars (the current one fills over the slide time; click to jump). Phones show two tiles. Then the **About band** (2026-12-09): portrait in full colour; About title, intro,
  four numbers as **odometer reels** that roll up right after each number has appeared (reel widths in em,
  measured once the font is ready)
  (screen readers get the plain value); About link. Then Selected
  work (`selectedWork`, 2-column, 3:4 covers).
- **About page** (2026-12-14): page title + intro line, then the same **About band** as Home (portrait left;
  both About paragraphs and the odometer numbers right), without the About link. Then **Experience**: one row per role (dates + type · mode | role + company in
  accent | bullet points with accent dashes), one column under 900px. Then the Contact box.
- **About page** (2026-12-17; references: one-page "About me" sheets in designers' PDF portfolios on LinkedIn):
  title "About" with an accent asterisk; the band adds a contact block under the photo (city, email, LinkedIn /
  Behance) and an accent "Hello! I'm" greeting above the name. Then **What I do** (large typographic list, static:
  no hover effect), then a compact **Résumé**: Experience as a tight list (accent dates, bold role,
  company · type · mode; each role opens with a +/− to show its results) beside a sidebar with Education,
  Software (logo tiles from `public/img/tools/<slug>.png`, files supplied by Fadi; two letters when a logo is missing), Languages (6-step level bars, CEFR), Skills (accent slashes) and Volunteering.
  Closing **Off the screen** part: the castellers' motto "Força, equilibri, valor i seny" in large accent type
  (Catalan in every language, translated below), the casteller photo (cropped so only Fadi is recognisable) and
  an "I'm a casteller" text.
- **Project card:** cover 3:4 + title + subtitle. Hover: a hairline (1px, 0.5px on retina) accent **line draws itself around the
  frame** (clockwise from the top-left, 1.6 s, rewinds on leave) and an accent **underline** on the
  title. No image zoom. (Replaced the earlier glow, 2026-12-04.)
- **Breadcrumbs** on every page except Home, in the `--arrow` colour.
- **Back to projects** button on Project pages (top left, beside the breadcrumbs, and again after the
  last Block). It returns to the previous page of this site (keeps scroll), or opens the Projects page.
- **Project page:** title, subtitle, optional Summary (4 fields), then every Block in order.
  Text Blocks: max 760 px; **Subheadings** small uppercase accent with a divider above.
  Embeds: 16:9 iframe with rounded border. Then "More projects" (next 3).
- **Projects page:** tag filter pills + 2-column grid.
- **CTA box** before the footer: "Let's work together" + Contact button.
- **Footer:** the Author's **symbol** left (rotates 45° on hover), nav and contact columns, © line.

## Motion (scroll)

From Fadi's references (Wildens, Spinza, Framer designer templates), on every page. Elements carry
`data-rv`; `site.js` adds `.in` when they scroll into view; styles in `site.css` (“Scroll motion”).
Only active when `html.motion` is set (JS on and no reduced motion), so nothing is ever hidden otherwise.

| `data-rv` | Effect | Used on |
|---|---|---|
| `title` | words rise from a mask one after another | page titles, section titles, CTA title |
| `up` | fade + rise | paragraphs, tag bar, form, back buttons, footer |
| `wipe` | a curtain in the page colour slides off; image settles from 112% | portraits |
| `frame` | unfolds from a thin horizontal strip | CTA box, embeds |
| `stagger` | each child comes in as it scrolls in, delayed by its position in its row | card grids, stats, summary |

Elements that come into view at the same moment play **in sequence**, top to bottom, 180 ms apart
(`--seq`); children of one `stagger` share a step.

**Project page parts** (2026-12-14): `head` blocks are 24–34px headings with an orange handle; Instagram embeds sit 3 per row (2 under 1000px,
1 under 700px), sized to the height the embed reports; videos are 9:16 tiles, 3 per row, with sound and controls (play on click; one at a time).

**Arrow links** (2026-12-14): only the words are underlined, never the → / ↗ (label in `.u`).

**Project page content is static** (2026-12-09): images, text, embeds and the summary appear without
animation; only the title, subtitle, back buttons and More projects animate.

## Theme

Dark by default. The toggle choice is saved in `localStorage` and applied by a tiny inline
script before first paint (no flash). Its hash is allowed in the Content-Security-Policy.

## Contact form

Name, Email, Message and Send. Send opens the Visitor's email app with the message ready
(a hint under the button says so); the address is also listed beside the form.
