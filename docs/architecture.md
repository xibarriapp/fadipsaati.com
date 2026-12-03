# Architecture

## Stack

| Piece | Choice | Why |
|---|---|---|
| Build | **`scripts/build.mjs`**, plain Node 22, **zero dependencies** | Turns `content/*.json` into static HTML for 6 Locales. Can be run and tested anywhere without installing packages. (Replaced Astro on 2026-12-03: the build had to run and be tested in an environment without package installs; the output is the same static HTML.) |
| Checks | **`scripts/check.mjs`**, zero dependencies | Broken internal links/images, missing `<title>`/`lang`, leftover template text, duplicate ids. |
| Package manager | **pnpm** | Only dev dependency: `wrangler`. |
| Runtime | Node 22 (`.nvmrc`) | |
| Hosting | **Cloudflare Workers + static assets** | Free with a private repo, preview URL per PR, real 301s (`_redirects`), headers (`_headers`), global CDN. |
| Edge logic | `worker/index.ts` | Runs first on every request: `www` → apex 301, language redirect on `/`, `/api/contact`. Everything else is passed to the static assets. |
| Email | Resend API (called from the Worker) | Contact form delivery. Key is a Worker secret. |
| Analytics | Cloudflare Web Analytics | Cookieless. Allowed in the CSP. |

Rejected: **GitHub Pages** — needs a paid GitHub plan for private repos, no previews per PR,
no real redirects or headers.

## Repository layout

```
content/site.json   Projects (+ Blocks), UI strings, About text, translations (TR map), clients
content/ui.json     Extra interface strings per Locale (menus, form messages, 404)
src/styles/site.css All CSS (tokens: docs/design_system.md)
src/scripts/site.js Client JS: theme, language menu, slider, tag filter, contact form
scripts/build.mjs   Build → dist/ (pages, sitemap.xml, robots.txt, hashed CSS/JS, CSP header)
scripts/check.mjs   Post-build checks (CI runs it)
worker/index.ts     Cloudflare Worker
public/             _redirects, _headers, fonts/, img/ (all images), favicons
migration/          scan.json of the old site (reference only)
docs/               Decisions (this file, domain, design system, glossary)
```

## Build

- `pnpm build` (= `node scripts/build.mjs`) writes `dist/`: 18 pages × 6 Locales = 108 pages
  + 404, `sitemap.xml` (all Locales), `robots.txt`.
- Every page has `<link rel="alternate" hreflang>` for all Locales, a canonical URL and Open Graph tags.
- CSS and JS are copied to `/_assets/` with a content hash in the file name (cached for a year).
- To change content, edit `content/site.json` (or `ui.json`), then build. The build fails if a
  `ui.json` key is missing in any Locale.

## Headers

`public/_headers` sets security and cache headers. The build appends a
**Content-Security-Policy**: only the site itself, the inline theme script (by hash),
Cloudflare Web Analytics, and iframes from `embed.figma.com`, `www.figma.com` and `player.vimeo.com`.
If a new embed host is needed, add it to `frame-src` in `scripts/build.mjs`.

## Hosting & deploys

- Worker name: `fadipsaati` (`wrangler.jsonc`). Static assets from `dist/`, `auto-trailing-slash`.
- **Pull request → `master`**: `.github/workflows/ci.yml` runs gitleaks → build → check, then
  `wrangler versions upload --preview-alias pr-<n>` and comments the **Preview** URL on the PR.
  Use it for the manual check.
- **Push to `master`**: `.github/workflows/deploy.yml` runs gitleaks → build → check →
  `wrangler deploy` to **Production**.
- Branching: one branch per feature, PR, manual check, squash merge (see CLAUDE.md).

## Secrets

| Secret | Where it lives | Used by |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | GitHub Actions secret; local `.env` | CI deploys (token template: *Edit Cloudflare Workers*, zone fadipsaati.com) |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions secret; local `.env` | CI deploys |
| `RESEND_API_KEY` | Cloudflare Worker secret (`wrangler secret put`); local `.dev.vars` | Contact form (not set at launch) |

Plain (non-secret) Worker vars: `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`.
Nothing secret is ever committed; `.gitignore` blocks env files and gitleaks checks every PR and deploy.

## DNS cutover

The domain is registered at Namecheap and its DNS is already on Cloudflare. The old records
still point to Adobe Portfolio. `wrangler.jsonc` declares the custom domains `fadipsaati.com`
and `www.fadipsaati.com`; Cloudflare creates their DNS records on deploy, **but refuses while
other records exist for the same names.**

At cutover (only after the Author approves the Preview):
1. Cloudflare → fadipsaati.com → **DNS → Records**: delete the `A`/`AAAA`/`CNAME` records for
   `fadipsaati.com` and `www` that point to Adobe Portfolio. (No email on the domain.)
2. Squash-merge the PR into `master`. The deploy attaches both custom domains.
3. Check `https://fadipsaati.com`, `https://www.fadipsaati.com` (→ apex) and an old URL such as
   `/makfero` (→ `/projects/makfero/`).
4. Enable Cloudflare Web Analytics for the zone.
5. Cancel the Adobe Portfolio site only once everything above works.

## Images

- `public/img/<slug>/` holds web copies (WebP, max 1600 px, quality 82; animated GIFs as
  animated WebP) of **every image of the old site**, in the old order (`cover-00`, `gallery-NN`).
  They were taken from the old site, so they are not full-resolution Originals.
- Replacing them with copies made from the Author's **Originals** is a later, separate PR.
  Originals stay outside git (`/originals/` is ignored).
- Watch out: GitHub rejects files > 100 MB; Cloudflare static assets max 25 MiB per file.
