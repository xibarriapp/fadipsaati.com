# Architecture

## Stack

| Piece | Choice | Why |
|---|---|---|
| Build | **`scripts/build.mjs`**, plain Node 22, **zero dependencies** | Turns `content/*.json` into static HTML for 6 Locales. Can be run and tested anywhere without installing packages. (Replaced Astro on 2026-12-03: the build had to run and be tested in an environment without package installs; the output is the same static HTML.) |
| Checks | **`scripts/check.mjs`**, zero dependencies | Broken internal links/images, broken redirect pages, missing `<title>`/`lang`, leftover template text, duplicate ids. |
| Local server | **`scripts/serve.mjs`**, zero dependencies | `pnpm preview`: serves `dist/` like GitHub Pages does. |
| Package manager | **pnpm** (or npm) | No dependencies at all. |
| Runtime | Node 22 (`.nvmrc`) | |
| Hosting | **GitHub Pages**, served from the `gh-pages` branch | Chosen by the Author (2026-12-04). Free because the repo is public. No server: everything is static. |

Consequences of having no server (decided 2026-12-04):
- **Language redirect** on `/` runs in the browser (inline script on the English home only).
- **Old URLs** get small redirect pages (`<meta refresh>` + canonical) instead of real 301s.
- **Security headers** cannot be set; the Content-Security-Policy is a `<meta>` tag.
- **Contact form** opens the Visitor's email app (`mailto:`) with the message filled in.
- `www` → apex is handled by GitHub Pages once the custom domain is set.

Previously considered: **Cloudflare Workers** (server-side language redirect, real 301s, form
that sends email). Set aside because it needed a Cloudflare account the Author doesn't use.

## Repository layout

```
content/site.json   Projects (+ Blocks), UI strings, About text, translations (TR map), clients
content/ui.json     Extra interface strings per Locale (menus, form messages, 404)
src/styles/site.css All CSS (tokens: docs/design_system.md)
src/scripts/site.js Client JS: theme, language menu, slider, tag filter, contact form (mailto)
scripts/build.mjs   Build → dist/ (pages, redirect pages, sitemap.xml, robots.txt, hashed CSS/JS)
scripts/og-images.py  Dev-only (Python + Pillow): share images public/og/*.jpg
scripts/check.mjs   Post-build checks (CI runs it)
scripts/serve.mjs   Local server for the manual check
scripts/publish-gh-pages.sh  Copies dist/ into the gh-pages branch (Production or a Preview folder)
public/             fonts/, img/ (all images), favicons; CNAME once the domain is switched
migration/          scan.json of the old site (reference only)
docs/               Decisions (this file, domain, design system, glossary)
```

## Build

- `pnpm build` (= `node scripts/build.mjs`) writes `dist/`: 18 pages × 6 Locales = 108 pages
  + 404 + 29 redirect pages, `sitemap.xml` (all Locales), `robots.txt`, `.nojekyll`.
- Env vars (not secret): `SITE_BASE` = path the site lives under (`""` on the custom domain,
  `/fadipsaati.com` on `xibarriapp.github.io`, plus `/pr-<n>` for a Preview), `SITE_ORIGIN`,
  `SITE_NOINDEX=1` (Previews and the github.io address are not indexed). CI sets them.
- Every page has `<link rel="alternate" hreflang>` for all Locales, a canonical URL and Open Graph tags.
- CSS and JS are copied to `/_assets/` with a content hash in the file name (cached for a year).
- To change content, edit `content/site.json` (or `ui.json`), then build. The build fails if a
  `ui.json` key is missing in any Locale.

## Security policy

Each page carries a Content-Security-Policy `<meta>` tag (built in `scripts/build.mjs`):
only the site itself, the two inline scripts (theme, language) by hash, and iframes from
`embed.figma.com`, `www.figma.com`, `player.vimeo.com` and `www.instagram.com` (post embeds). If a new embed host is needed,
add it to `frame-src` in `scripts/build.mjs`.

## Hosting & deploys

- GitHub → Settings → Pages: **Source = Deploy from a branch, `gh-pages` / root.**
- **Pull request → `master`**: `.github/workflows/ci.yml` runs gitleaks → build → check, then
  publishes the **Preview** into `gh-pages/pr-<n>/` and comments its link on the PR
  (`https://xibarriapp.github.io/fadipsaati.com/pr-<n>/` until the domain switch,
  `https://fadipsaati.com/pr-<n>/` after). Closing the PR removes the folder
  (`cleanup-preview.yml`). Use the Preview for the manual check.
- **Push to `master`**: `.github/workflows/deploy.yml` runs gitleaks → build → check → publishes
  **Production** to the `gh-pages` root (Preview folders are kept).
- Branching: one branch per feature, PR, manual check, squash merge (see CLAUDE.md).

## Secrets

There are **no secrets** today: GitHub Pages needs no keys (CI uses the built-in `GITHUB_TOKEN`)
and the contact form needs no email service. If one is ever added, it lives in a local `.env`
(git-ignored) and in GitHub Actions secrets, never in a commit. gitleaks checks every PR and deploy.

## DNS cutover

The domain is registered at **Namecheap** and points to Adobe Portfolio until the switch.
Do this only after the Author approves the site on the github.io address:

1. PR adding `public/CNAME` containing `fadipsaati.com` → manual check → squash merge.
   Production is rebuilt for the domain root, and GitHub Pages sets the custom domain.
2. Namecheap → Domain List → fadipsaati.com → **Advanced DNS**: delete the records pointing to
   Adobe Portfolio, then add:
   - `A` `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` `www` → `xibarriapp.github.io.`
   (No email on the domain, so there are no MX records to keep.)
3. GitHub → Settings → Pages: wait for the DNS check to pass, then tick **Enforce HTTPS**.
4. Check `https://fadipsaati.com`, `https://www.fadipsaati.com` (→ apex) and an old URL such as
   `/makfero` (→ `/projects/makfero/`).
5. Cancel the Adobe Portfolio site only once everything above works.

## SEO

- Every page: own `<title>` and description (`i18n.<l>.seo` for Home/Projects/About/Contact, each
  Project's `seo` text translated through `tr`), canonical, hreflang for the 6 Locales + x-default.
- Structured data (JSON-LD `@graph`): `Person` (Fadi: Barcelona, LinkedIn, Behance) and `WebSite` on
  every page; `CreativeWork` + `BreadcrumbList` on Project pages. JSON-LD is a data block, not a
  script, so the CSP does not need to allow it.
- Share previews (Open Graph / Twitter): 1200×630 JPG from `public/og/` — `site.jpg` (Home, Projects,
  Contact), `about.jpg`, and `<slug>.jpg` per Project. Make them with `python3 scripts/og-images.py`
  after adding a Project or changing its hero; the build fails if one is missing.
- Image `alt` texts describe each image (English, all Locales).
- Google Search Console and Bing Webmaster Tools: domain verified by DNS TXT record; sitemap
  `https://fadipsaati.com/sitemap.xml` submitted (2026-12-15).

## Images

- `public/img/<slug>/` holds web copies (WebP, max 1600 px, quality 82; animated GIFs as
  animated WebP) of **every image of the old site**, in the old order (`cover-00`, `gallery-NN`).
  They were taken from the old site, so they are not full-resolution Originals.
- Replacing them with copies made from the Author's **Originals** is a later, separate PR.
  Originals stay outside git (`/originals/` is ignored).
- Watch out: GitHub rejects files > 100 MB, and GitHub Pages sites should stay under 1 GB (today ~45 MB).
