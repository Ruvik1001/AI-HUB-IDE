# Upstream sync cadence policy

## Tracks

| Track | Cadence | Trigger | Branch | Merge bar |
|-------|---------|---------|--------|-----------|
| **Routine stable** | At least **monthly**, or within **14 days** of a new `X.Y.Z` stable tag when probe shows drift | Planned / `upstream-sync.yml` weekly probe | `sync/oss-<tag>` | Overlay smoke green; gallery guard; patch surface; extension tests; `UPSTREAM` + plan/diff updated |
| **Security** | **ASAP** (target ≤ **72h** after known High/Critical GHSA or Chromium/Electron KEV affecting the pin) | Advisory / CVE / Electron bump in vscode | `sync/security-YYYYMMDD-<tag>` | Same gates; may skip non-security doc churn; prefer preview channel first |
| **Probe only** | Weekly (cron) | New tags detected | report-only | No auto-merge |

## Rules

1. Prefer **stable numeric tags** (`X.Y.Z`). Never pin Insiders/`main` for claimed artifacts.
2. Record **immutable SHA** + capture date + Node + Electron/target + package manager in `UPSTREAM` atomically.
3. Write/update `docs/UPSTREAM_UPGRADE_PLAN.md` **before** applying a major jump or security pin change.
4. Keep patch surface at **zero** unless Extension API cannot solve the need; growth fails CI (`compare-patch-surface.mjs`).
5. After sync, re-audit branding, telemetry off, Open VSX gallery, empty/own update URL — never Microsoft Marketplace.
6. Security track may skip intermediate minors when a later tag clearly contains the fix; document advisory links in the PR/plan.
7. Electron installer / signed stable remain **separate** promote steps — upstream pin bump alone does not claim them.

## Ownership

IDE maintainers own Code-OSS pin. Notify Platform only if `docs/api-matrix.md` / extension `engines.vscode` forces a server contract change (rare).
