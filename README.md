# fadipsaati.com

Portfolio of Fadi Pierre Saati. Static site built by a zero-dependency Node script, hosted on
Cloudflare Workers.

```bash
pnpm build      # → dist/ (plain Node 22, no install needed)
pnpm check      # links, images, page sanity
pnpm install && pnpm preview    # run the real Worker locally (wrangler dev)
```

Start with [CLAUDE.md](CLAUDE.md) and the [`docs/`](docs) folder.

## One-time setup

1. **Cloudflare:** create an API token with the *Edit Cloudflare Workers* template (zone: fadipsaati.com).
2. **GitHub → Settings → Secrets and variables → Actions:** add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. **Contact form (optional):** create a Resend account, verify the `fadipsaati.com` domain, then
   `pnpm wrangler secret put RESEND_API_KEY`.
4. **Branch protection on `master`:** require a PR and the CI checks to pass.
5. **Go live:** see [docs/architecture.md → DNS cutover](docs/architecture.md#dns-cutover).
