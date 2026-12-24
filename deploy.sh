#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

git_dir=$(git rev-parse --absolute-git-dir)
exec 9>"$git_dir/alqawan-deploy.lock"
flock -n 9 || exit 0

target=$(git rev-parse HEAD)
deployed_file="$git_dir/alqawan-deployed"
if [[ -f "$deployed_file" && "$(<"$deployed_file")" == "$target" ]]; then
  exit 0
fi

# Cron does not load the interactive shell's Node.js environment.
if ! command -v pm2 >/dev/null && [[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]]; then
  set +u
  source "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
  nvm use --silent default
  set -u
fi

pm2 restart alqawan
printf '%s\n' "$target" > "$deployed_file"
