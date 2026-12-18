#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$ROOT/.cache/vscode"
[[ -d "$CACHE" ]] || { echo "run fetch-upstream.sh first"; exit 1; }
cp "$ROOT/product/product.json" "$CACHE/product.json"
mkdir -p "$ROOT/build-metadata"
python3 - <<PY
import hashlib, json, subprocess, time
from pathlib import Path
root = Path(r"$ROOT")
prod = (root / "product/product.json").read_bytes()
head = subprocess.check_output(["git","-C",str(root/".cache/vscode"),"rev-parse","HEAD"], text=True).strip()
meta = {
  "applied_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
  "product_sha256": hashlib.sha256(prod).hexdigest(),
  "upstream_head": head,
}
(root/"build-metadata/last-apply.json").write_text(json.dumps(meta, indent=2)+"\n", encoding="utf-8")
print("OK applied product.json", meta)
PY
