#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$ROOT/.cache/vscode"
[[ -d "$CACHE" ]] || { echo "run fetch-upstream.sh first"; exit 1; }
node "$ROOT/scripts/merge-product.mjs"
node "$ROOT/scripts/apply-core-branding.mjs" "$CACHE"
node "$ROOT/scripts/hide-builtin-ai-chrome.mjs" "$CACHE"
node "$ROOT/scripts/strip-copilot-payload.mjs" "$CACHE"
mkdir -p "$ROOT/build-metadata"
python3 - <<PY
import hashlib, json, subprocess, time
from pathlib import Path
root = Path(r"$ROOT")
prod = (root / ".cache/vscode/product.json").read_bytes()
head = subprocess.check_output(["git","-C",str(root/".cache/vscode"),"rev-parse","HEAD"], text=True).strip()
overlay = (root / "product/product.json").read_bytes()
meta = {
  "applied_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
  "overlay_sha256": hashlib.sha256(overlay).hexdigest(),
  "product_sha256": hashlib.sha256(prod).hexdigest(),
  "upstream_head": head,
}
(root/"build-metadata/last-apply.json").write_text(json.dumps(meta, indent=2)+"\n", encoding="utf-8")
print("OK applied product.json", meta)
PY
