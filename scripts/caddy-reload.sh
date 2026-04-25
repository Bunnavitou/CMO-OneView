#!/usr/bin/env bash
# Hot-reload the Caddyfile from the repo symlink.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CADDYFILE="$REPO_ROOT/caddy/Caddyfile"

echo "==> Validating $CADDYFILE"
caddy validate --config "$CADDYFILE" --adapter caddyfile

echo "==> Reloading Caddy"
caddy reload --config "$CADDYFILE" --adapter caddyfile
echo "==> Caddy reloaded."
