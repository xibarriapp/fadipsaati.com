# fadipsaati.com

Portfolio of Fadi Pierre Saati. Static site built by a zero-dependency Node script, hosted on
GitHub Pages.

```bash
pnpm build      # → dist/ (plain Node 22, nothing to install)
pnpm check      # links, images, page sanity
pnpm preview    # build + serve at http://localhost:4321
```

Start with [CLAUDE.md](CLAUDE.md) and the [`docs/`](docs) folder.

## One-time setup

1. **GitHub → Settings → Pages:** Source = *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`.
   (The branch is created by the first CI run.)
2. **Branch protection on `master`:** require a PR and the CI checks to pass.
3. **Go live on fadipsaati.com:** see [docs/architecture.md → DNS cutover](docs/architecture.md#dns-cutover).
