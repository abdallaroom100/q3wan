#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

# Cron does not load the interactive shell's Node.js environment.
if ! command -v pm2 >/dev/null && [[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]]; then
  set +u
  source "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
  nvm use --silent default
  set -u
fi

git_dir=$(git rev-parse --absolute-git-dir)
exec 9>"$git_dir/alqawan-deploy.lock"
flock -n 9 || exit 0

if [[ "$(git branch --show-current)" != main || -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "Deployment requires a clean main branch." >&2
  exit 1
fi

git fetch origin main
target=$(git rev-parse FETCH_HEAD)
if ! git merge-base --is-ancestor HEAD "$target"; then
  echo "Local main has commits outside origin/main." >&2
  exit 1
fi

deployed_file="$git_dir/alqawan-deployed"
if [[ "$(git rev-parse HEAD)" == "$target" && -f "$deployed_file" && "$(<"$deployed_file")" == "$target" ]]; then
  exit 0
fi

pm2 describe alqawan >/dev/null
git merge --ff-only "$target"
npm ci --include=dev --prefix client
npm run build --prefix client
npm ci --omit=dev --prefix server
pm2 restart alqawan
printf '%s\n' "$target" > "$deployed_file"
