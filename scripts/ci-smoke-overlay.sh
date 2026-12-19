#!/usr/bin/env bash
# Clean-CI smoke for claimed linux-x64 overlay package (not Electron GUI).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

test -f UPSTREAM
test -f product/product.json
test -f build/platforms.json
grep -q 'linux-x64' build/platforms.json

node scripts/check-gallery.mjs
node scripts/compare-patch-surface.mjs
node scripts/verify-update-manifest.mjs

bash scripts/fetch-upstream.sh
bash scripts/apply-product.sh

# Extension compile + bundle into upstream tree
(
  cd extensions/ai-hub
  npm ci
  npm run typecheck
  npm test
  npm run compile
)
bash scripts/bundle-extension.sh
test -f .cache/vscode/extensions/ai-hub/package.json
test -f .cache/vscode/product.json
grep -q 'AI-HUB IDE' .cache/vscode/product.json
grep -q 'open-vsx.org' .cache/vscode/product.json
! grep -qi 'marketplace.visualstudio.com' .cache/vscode/product.json
! grep -Eq '"quality"[[:space:]]*:' .cache/vscode/product.json
! grep -q 'GitHub\.copilot' .cache/vscode/product.json
node -e "const p=require('./.cache/vscode/product.json'); if(!Array.isArray(p.builtInExtensions)||p.builtInExtensions.length===0) process.exit(1); if(!p.defaultChatAgent||p.defaultChatAgent.extensionId!=='aihub.disabled-chat-agent') process.exit(1); if(!p.configurationDefaults||p.configurationDefaults['chat.disableAIFeatures']!==true) process.exit(1);"
node scripts/grep-packaged-ui.mjs .cache/vscode

node scripts/generate-extension-sbom.mjs
mkdir -p dist-artifacts/_staging
cp product/product.json dist-artifacts/_staging/
cp extensions/ai-hub/package.json dist-artifacts/_staging/extension.package.json
cp ThirdPartyNotices.txt dist-artifacts/_staging/
cp build-metadata/extension-sbom.cdx.json dist-artifacts/_staging/

export AIHUB_PLATFORM=linux-x64
export AIHUB_CHANNEL="${AIHUB_CHANNEL:-preview}"
export AIHUB_UNSIGNED="${AIHUB_UNSIGNED:-1}"
node scripts/write-artifact-metadata.mjs

test -f dist-artifacts/linux-x64/artifact-metadata.json
python3 - <<'PY'
import json
from pathlib import Path
m=json.loads(Path("dist-artifacts/linux-x64/artifact-metadata.json").read_text())
assert m["upstreamSha"]
assert m["downstreamCommit"]
assert m["extensionVersion"]
assert m["claimed_platform"] is True
assert m["buildEnvironment"]["required_node"]=="24.22.3"
print("smoke-overlay OK", m["extensionVersion"], m["upstreamSha"][:12])
PY
