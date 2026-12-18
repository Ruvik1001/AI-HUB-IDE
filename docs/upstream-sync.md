# Upstream sync

## Remotes

```bash
git remote -v
# origin    https://github.com/Ruvik1001/AI-HUB-IDE.git
# upstream  https://github.com/microsoft/vscode.git
```

This repository **does not** store the full Code-OSS tree. Sync means: bump the pin, refresh cache, re-apply overlay/patches, rebuild.

## Bump procedure

1. Choose a new upstream **tag** (prefer stable `X.Y.Z`, not Insiders).
2. Record SHA:
   ```bash
   git ls-remote --tags upstream | grep 'refs/tags/1.108.0$'
   ```
3. Update `UPSTREAM` file (tag, SHA, date, node, electron).
4. `scripts/fetch-upstream.ps1` / `.sh` — shallow clone/fetch into `.cache/vscode`.
5. `scripts/apply-product.ps1` — copy `product/product.json` over cache.
6. Re-apply any files under `patches/` (see `docs/patch-list.md`).
7. Build + smoke (see `docs/build.md`).
8. Commit overlay changes; tag `ide-v…+oss.<tag>`.

## Conflict policy

- Prefer extension/API solutions over new core patches.
- If a patch fails to apply, stop the release; do not ship a half-patched tree.
