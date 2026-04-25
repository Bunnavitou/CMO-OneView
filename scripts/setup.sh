#!/usr/bin/env bash
# One-time Mac mini setup for CMO-OneView.
# Installs prerequisites, symlinks the Caddyfile, boots PM2, and sets services to start on login.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

echo "==> CMO-OneView setup (repo: $REPO_ROOT)"

# --- Homebrew ---
if ! command -v brew >/dev/null 2>&1; then
  echo "==> Installing Homebrew"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi

# --- Required packages ---
for pkg in node@20 postgresql@16 caddy cloudflared; do
  if ! brew list --versions "$pkg" >/dev/null 2>&1; then
    echo "==> Installing $pkg"
    brew install "$pkg"
  fi
done

# --- PM2 (global npm) ---
if ! command -v pm2 >/dev/null 2>&1; then
  echo "==> Installing pm2"
  npm install -g pm2
fi

# --- Services ---
brew services start postgresql@16 || true
brew services start caddy || true

# --- Caddyfile symlink into Homebrew's expected location ---
CADDY_ETC="$(brew --prefix)/etc/Caddyfile"
if [[ -L "$CADDY_ETC" && "$(readlink "$CADDY_ETC")" == "$REPO_ROOT/caddy/Caddyfile" ]]; then
  echo "==> Caddyfile already symlinked"
else
  echo "==> Symlinking Caddyfile → $CADDY_ETC"
  [[ -f "$CADDY_ETC" && ! -L "$CADDY_ETC" ]] && mv "$CADDY_ETC" "$CADDY_ETC.bak.$(date +%s)"
  ln -sfn "$REPO_ROOT/caddy/Caddyfile" "$CADDY_ETC"
fi
brew services reload caddy || true

# --- npm workspace install + build ---
npm install
npm run build

# --- PM2 bootstrap ---
pm2 start ecosystem.config.js || pm2 reload ecosystem.config.js
pm2 save
pm2 startup || true   # print command to enable on boot

echo "==> Setup complete."
echo "   Web:     http://localhost/cmo-oneview-web/"
echo "   API:     http://localhost/cmo-oneview-api/health"
echo "   Webhook: http://localhost/deploy"
