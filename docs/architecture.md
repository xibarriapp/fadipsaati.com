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
`embed.figma.com`, `www.figma.com` and `player.vimeo.com`. If a new embed host is needed,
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

Done on **2026-12-04**. The domain is registered at **Namecheap** and uses **Namecheap Web Hosting
DNS** (nameservers `dns1/dns2.namecheaphosting.com`, from the Stellar hosting plan). So the
records are edited in **Namecheap → Hosting List → Go to cPanel → Zone Editor → fadipsaati.com**,
not on the domain's "Advanced DNS" page.

Records changed (TTL 300):
- `fadipsaati.com` `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  (was `151.101.192.119`, Adobe Portfolio)
- `fadipsaati.com` `AAAA` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
- `www` `CNAME` → `xibarriapp.github.io.` (was `fadipsaati.com`)

Kept unchanged: MX/SPF/DKIM/DMARC (hosting email) and the cPanel helper records
(`mail`, `webmail`, `cpanel`, `autodiscover`, …).

`public/CNAME` (`fadipsaati.com`) makes GitHub Pages serve the site on the domain. After DNS
updates: GitHub → Settings → Pages → **Enforce HTTPS**.

**Rollback:** set the apex `A` back to `151.101.192.119` (remove the other `A`/`AAAA`) and `www`
back to `CNAME fadipsaati.com`. Keep the Adobe Portfolio subscription until the new site is confirmed.

## Images

- `public/img/<slug>/` holds web copies (WebP, max 1600 px, quality 82; animated GIFs as
  animated WebP) of **every image of the old site**, in the old order (`cover-00`, `gallery-NN`).
  They were taken from the old site, so they are not full-resolution Originals.
- Replacing them with copies made from the Author's **Originals** is a later, separate PR.
  Originals stay outside git (`/originals/` is ignored).
- Watch out: GitHub rejects files > 100 MB, and GitHub Pages sites should stay under 1 GB (today ~45 MB).
