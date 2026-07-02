#!/usr/bin/env bash
set -euo pipefail

if [ "${1:-}" = "" ]; then
  echo "Usage: ./push-to-github.sh <github-repo-url> [branch]"
  echo "Example: ./push-to-github.sh git@github.com:yourname/travelBooking.git main"
  exit 1
fi

repo_url="$1"
branch="${2:-main}"

if [ ! -d .git ]; then
  git init
fi

git add .
git commit -m "Initial travel booking experience" || true
git branch -M "$branch"
git remote remove origin >/dev/null 2>&1 || true
git remote add origin "$repo_url"
git push -u origin "$branch"
