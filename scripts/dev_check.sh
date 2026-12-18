#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
node scripts/check-hub-ide-contract.mjs
cd extensions/ai-hub
if [[ ! -d node_modules ]]; then npm ci; fi
npm test
echo "OK: IDE extension dev_check finished"
