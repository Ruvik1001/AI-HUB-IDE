# Upstream sync

## Remotes

```bash
git remote -v
# origin    https://github.com/Ruvik1001/AI-HUB-IDE.git
# upstream  https://github.com/microsoft/vscode.git
```

This repository **does not** vendor the full Code-OSS tree. Sync = bump pin → refresh `.cache/vscode` → re-apply overlay/patches → build/test matrix → RC.

## Cadence

Authoritative policy: [`upstream-cadence.md`](upstream-cadence.md).

| Track | Trigger | Branch | Goal |
|-------|---------|--------|------|
| Planned | Manual / monthly (≤14d after new stable) | `sync/oss-<tag>` | New upstream stable tag |
| Security | Advisory / critical CVE (≤72h target) | `sync/security-<date>` | Accelerated path (see below) |
| Weekly probe | Schedule | report-only | Detect new tags; no auto-merge |

## Planned sync procedure

1. Choose upstream **tag** (prefer `X.Y.Z`, not Insiders).
2. Record SHA: `git ls-remote --tags https://github.com/microsoft/vscode.git | grep 'refs/tags/X.Y.Z$'`
3. Open branch `sync/oss-X.Y.Z` from `main`.
4. Update [`UPSTREAM`](../UPSTREAM) (tag, SHA, date, node, electron from that tag’s `.nvmrc` / `package.json`).
5. `scripts/fetch-upstream.*` → checkout exact SHA.
6. `scripts/apply-product.*` → merge overlay `product/product.json` onto upstream `product.json`.
7. Apply `patches/*.patch` in order; on failure **stop** and attach conflict report (do not ship half-patched).
8. Run claimed-platform CI matrix + `compare-patch-surface.mjs`.
9. If patch count grew unexpectedly, update baseline only after review.
10. Open PR → merge → tag release candidate `ide-rc…+oss.<tag>` → promote via `docs/release.md`.

Automation: [`.github/workflows/upstream-sync.yml`](../.github/workflows/upstream-sync.yml) (`workflow_dispatch` + weekly tag probe).

## Conflict report (required on failure)

Write `build-metadata/sync-conflict-report.md` with:

- Target tag/SHA
- Patch id that failed
- `git apply` / `patch` stderr
- Decision: drop patch / rewrite / block release

## Security update flow (accelerated)

Workflow: [`.github/workflows/security-update.yml`](../.github/workflows/security-update.yml)

1. Branch `sync/security-YYYYMMDD` from `main`.
2. Pin **only** the minimal upstream tag/SHA that contains the fix (may skip intermediate minors if cherry-pick/tag exists).
3. Skip nightly/channel noise; still run gallery guard, patch-surface, extension tests, claimed overlay smokes.
4. Prefer shipping **preview** first; promote **stable** after signature + short soak.
5. Document CVE/advisory link in PR body; notify Platform owners only if API matrix changes (usually IDE-only).

## Patch surface signal

`scripts/compare-patch-surface.mjs` fails CI when `patches/*.patch` or documented active rows grow beyond `AIHUB_PATCH_MAX_GROWTH` (default **0**) vs `build/patch-surface-baseline.json`.

## IDE vs Platform

Upstream Code-OSS bumps do not bump AI-HUB Server. Keep API matrix (`docs/api-matrix.md`) green; extension `engines.vscode` must remain compatible with the new host version.
