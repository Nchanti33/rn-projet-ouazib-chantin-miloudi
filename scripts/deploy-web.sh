#!/usr/bin/env bash
# Publishes dist/ (built by `npm run predeploy`) as the only commit of the gh-pages branch.
set -euo pipefail

REMOTE_URL="$(git remote get-url origin)"
cd dist

# GitHub Pages would run Jekyll, which drops folders starting with "_" (like _expo/)
touch .nojekyll

rm -rf .git
git init -q -b gh-pages
# -f: dist/assets/node_modules holds images and icon fonts, and a global gitignore may skip node_modules
git add -A -f
git commit -q -m "Deploy web version"
git push -q -f "$REMOTE_URL" gh-pages
rm -rf .git

echo "Published to the gh-pages branch"
