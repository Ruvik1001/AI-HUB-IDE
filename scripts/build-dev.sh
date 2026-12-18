#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$ROOT/.cache/vscode"
STATUS="$ROOT/build-metadata/BUILD_STATUS.md"
mkdir -p "$ROOT/build-metadata"
[[ -d "$CACHE" ]] || { echo "fetch-upstream first"; exit 1; }
NODE_V="$(node -v)"
echo "Host Node: $NODE_V (want 24.22.3 per .nvmrc / UPSTREAM)"
cd "$CACHE"
[[ -d node_modules ]] || npm ci
set +e
npm run compile
RC=$?
set -e
SHA="$(git rev-parse HEAD)"
PROD_SHA="$(sha256sum "$ROOT/product/product.json" | awk '{print $1}')"
cat > "$STATUS" <<EOF
# BUILD_STATUS

- when: $(date -u +%Y-%m-%dT%H:%M:%SZ)
- platform: $(uname -s)
- host_node: $NODE_V
- upstream_sha: $SHA
- success: $([[ $RC -eq 0 ]] && echo true || echo false)
- product_sha256: $PROD_SHA
EOF
exit $RC
