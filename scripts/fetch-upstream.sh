#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck disable=SC1091
source /dev/null
TAG="$(grep '^UPSTREAM_TAG=' "$ROOT/UPSTREAM" | cut -d= -f2-)"
SHA="$(grep '^UPSTREAM_SHA=' "$ROOT/UPSTREAM" | cut -d= -f2-)"
CACHE="$ROOT/.cache/vscode"
mkdir -p "$(dirname "$CACHE")"
echo "Fetching microsoft/vscode $TAG ($SHA) → $CACHE"
export GIT_HTTP_VERSION="${GIT_HTTP_VERSION:-HTTP/1.1}"
if [[ ! -d "$CACHE/.git" ]]; then
  git clone --depth 1 --branch "$TAG" --single-branch https://github.com/microsoft/vscode.git "$CACHE"
fi
git -C "$CACHE" fetch --depth 1 origin tag "$TAG" || true
git -C "$CACHE" checkout "$SHA"
HEAD="$(git -C "$CACHE" rev-parse HEAD)"
[[ "$HEAD" == "$SHA" ]] || { echo "Expected $SHA got $HEAD"; exit 1; }
[[ -f "$CACHE/package.json" ]] || { echo "Checkout incomplete: missing package.json"; exit 1; }
echo "OK upstream at $HEAD"
