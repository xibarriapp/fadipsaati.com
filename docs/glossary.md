# Glossary — ubiquitous language

Use exactly these terms everywhere: code identifiers, file names, URLs, UI copy, commits, docs
and conversation. If you need a new term, add it here first.

| Term | Definition | In code | Don't say |
|---|---|---|---|
| **Portfolio** | The whole website fadipsaati.com. | — | site (ok informally), web |
| **Author** | Fadi Pierre Saati, owner of the Portfolio and of every image in it. | `author` | user, owner |
| **Visitor** | Anyone browsing the Portfolio. | `visitor` | user, client |
| **Project** | Any single piece of work shown in the Portfolio (a poster, a brand, an app…). Has a slug, title, Tags, cover and a body of Blocks. | `projects[]` in `content/site.json` | work item, post, piece |
| **Case study** | A Project that documents a full UX process (context, role, process, outcome). A Case study **is** a Project with `kind: 'case'`. Currently: Xibarri, OQtima. | `kind: 'case'` | UX project, deep dive |
| **Projects page** | The page that lists all Projects (`/projects/`). Nav label: "Projects". (Was "Work" on the old site; `/work` now redirects here.) | `R.projects`, `projectsPage()` | work page, portfolio page |
| **Tag** | A discipline label on a Project (e.g. "Branding", "UI/UX Design"). A Project has 1..n Tags. Free list, but reuse existing ones. | `tags: string[]` | category, discipline, label |
| **Hero image** | A landscape image used only in the Home hero slider (`hero`, crop point `heroFocus`). Optional; without it the slider uses the Cover. Which Projects appear, and in what order, is set by `heroSlides` in `content/site.json`; the four Projects floating around it by `heroFloats` (their Covers). Recommended 2560 × 1440 with the key content in the centre 720 × 1000 px. | `hero`, `heroFocus` | banner image |
| **Cover** | The image that represents a Project in the Projects grid and social previews. | `cover` | thumbnail, hero image |
| **Block** | One piece of a Project body, in order: text, image, image grid, link or embed. Mirrors the old Adobe Portfolio "modules". | `blocks[]`, `kind: 'text' \| 'img' \| 'grid' \| 'link' \| 'embed'` | module, section |
| **Subheading** | A short line inside a text Block (no closing punctuation, between paragraphs). Rendered as a small uppercase heading. | `textParts()` → `head` | title, label |
| **Summary** | The short structured intro of a Project: Role, Context, Status, Success measure (when present). | `summary` | description, meta |
| **Original** | The full-quality image file supplied by the Author. Kept outside git (`/originals/` is ignored); the site uses web copies in `public/img/`. | `originals` | source, raw |
| **Locale** | One of the 6 languages: `en` (default), `es` (Castellano), `ca`, `fr`, `pt` (Brazilian Portuguese, `pt-BR`), `it`. | `LOCALES`, `Locale` | language code, lang (ok as cookie name) |
| **Theme** | Light or dark appearance. Dark by default; the Visitor's toggle choice is remembered. | `theme` | mode, skin |
| **Contact** | The page with the contact form, email, phone and LinkedIn. | `pages/contact` | get in touch, hire me |
| **Preview** | A copy of the Portfolio built from a PR, published at `…/pr-<n>/` on GitHub Pages, used for the manual check. | `gh-pages/pr-<n>/` | staging, test site |
| **Production** | The live site, published from `master` to the `gh-pages` root (fadipsaati.com after the domain switch). | `gh-pages` root | live, prod (ok informally) |
| **Design direction** | One of the candidate visual options explored before approval. Approved: 01 Eclipsis. | — | theme, template |
| **Brand guidelines** | The extra boards (lockup, colours, clear space, palette, typography, app icon) added to the Exwalt Project at the Author's request. | `brand-0N.webp` | style guide |
