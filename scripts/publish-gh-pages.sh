#!/usr/bin/env bash
# Publishes ./dist into the gh-pages branch (which GitHub Pages serves).
#   scripts/publish-gh-pages.sh ""        → Production: the branch root (keeps pr-* Preview folders)
#   scripts/publish-gh-pages.sh "pr-12"   → Preview:    the pr-12/ folder only
# Runs in GitHub Actions with a token that can push. See docs/architecture.md#hosting
set -euo pipefail
TARGET="${1:-}"
MSG="${2:-publish}"
WORK="$(mktemp -d)"
# In CI, authenticate with the built-in GITHUB_TOKEN (never printed). Locally, use origin as is.
if [ -n "${GITHUB_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  REMOTE="https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
else
  REMOTE="$(git config --get remote.origin.url)"
fi

if git ls-remote --exit-code --heads "$REMOTE" gh-pages >/dev/null 2>&1; then
  git clone --quiet --depth 1 --branch gh-pages "$REMOTE" "$WORK"
else
  git init --quiet "$WORK"
  git -C "$WORK" checkout --quiet --orphan gh-pages
  git -C "$WORK" remote add origin "$REMOTE"
fi

if [ -z "$TARGET" ]; then
  # Production: replace everything except Preview folders and .git.
  find "$WORK" -mindepth 1 -maxdepth 1 ! -name '.git' ! -name 'pr-*' -exec rm -rf {} +
  cp -R dist/. "$WORK/"
else
  rm -rf "${WORK:?}/$TARGET"
  mkdir -p "$WORK/$TARGET"
  cp -R dist/. "$WORK/$TARGET/"
  touch "$WORK/.nojekyll"
fi

cd "$WORK"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A
if git diff --cached --quiet; then
  echo "Nothing changed."
  exit 0
fi
git commit --quiet -m "$MSG"
git push --quiet origin gh-pages
echo "Published to gh-pages/${TARGET}"
