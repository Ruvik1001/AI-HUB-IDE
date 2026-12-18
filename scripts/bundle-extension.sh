#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$ROOT/.cache/vscode"
EXT="$ROOT/extensions/ai-hub"
DST="$CACHE/extensions/ai-hub"
[[ -d "$CACHE" ]] || { echo "fetch-upstream first"; exit 1; }
(
  cd "$EXT"
  [[ -d node_modules ]] || npm ci
  npm run compile
)
rm -rf "$DST"
mkdir -p "$DST"
cp "$EXT/package.json" "$DST/"
cp -R "$EXT/out" "$DST/out"
cp -R "$EXT/media" "$DST/media"
echo "Bundled extension → $DST"
