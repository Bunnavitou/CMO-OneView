#!/usr/bin/env bash
# Pull latest, rebuild only the apps/packages that changed, reload PM2 + Caddy.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

echo "==> Deploying CMO-OneView ($(date -u +%Y-%m-%dT%H:%M:%SZ))"

PREV_SHA="$(git rev-parse HEAD)"
git fetch --quiet origin main
git reset --hard origin/main
NEW_SHA="$(git rev-parse HEAD)"

if [[ "$PREV_SHA" == "$NEW_SHA" ]]; then
  echo "==> No new commits — nothing to deploy."
  exit 0
fi

changed() { git diff --name-only "$PREV_SHA" "$NEW_SHA" | grep -qE "^$1"; }

echo "==> npm install"
npm install

if changed 'apps/web/' || changed 'packages/shared/'; then
  echo "==> Rebuilding web"
  npm run build -w @cmo/web
  pm2 reload cmo-oneview-web || pm2 start ecosystem.config.js --only cmo-oneview-web
fi

if changed 'apps/api/' || changed 'packages/shared/'; then
  echo "==> Rebuilding api"
  npm run build -w @cmo/api
  pm2 reload cmo-oneview-api || pm2 start ecosystem.config.js --only cmo-oneview-api
fi

if changed 'caddy/Caddyfile'; then
  echo "==> Reloading Caddy"
  "$REPO_ROOT/scripts/caddy-reload.sh"
fi

pm2 save
echo "==> Deploy complete: $PREV_SHA → $NEW_SHA"
