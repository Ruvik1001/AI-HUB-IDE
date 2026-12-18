# PROGRESS — Prompt 17 (IDE upstream sync / Code-OSS compatibility)

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Prompt | user PROMPT 17 |
| Repo | **AI-HUB-IDE only** |
| Status | **DONE_WITH_LIMITATIONS** |
| Selected upstream | **`1.151.0`** @ `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` (latest stable at query time) |
| Full Electron / pnpm Code-OSS compile | **NOT RUN** |
| Push | not performed |

## Scope

Remove stale pin; disciplined sync to current stable Code-OSS; plan-before-apply; overlay reproduce; cadence policy; honest claims.

## Findings

| Item | Result |
|------|--------|
| Prior pin `1.107.1` / Electron 39.2.3 | Behind latest stable by many minors; security lag (e.g. CVE-2026-2441 needed Electron ≥39.6.0; Dec 2026 High GHSAs) |
| Latest suitable stable | **1.151.0** — Node **24.22.3**, **pnpm@12.26.0**, Electron target **43.8.13** |
| Commit provenance | GitHub API `verified: true` / `reason: valid` |
| Core patches to rebase | **None** |

## Implemented

- `docs/UPSTREAM_UPGRADE_PLAN.md` (+ ru) **before** apply
- Atomic `UPSTREAM` + `.nvmrc` + CI Node 24.22.3 + metadata/scripts/docs
- Cadence: `docs/upstream-cadence.md` (+ ru); linked from `upstream-sync.md`
- Notices pin stanza; BUILD_STATUS honesty; `upstream-diff-report.md`
- Clean fetch + overlay apply + gallery/extension/updater smoke

## Tests

| Command / check | Result |
|-----------------|--------|
| Clean `fetch-upstream.ps1` SHA verify | **PASS** |
| `apply-product` + `check-gallery` | **PASS** |
| `compare-patch-surface` | **PASS** |
| `npm run test:update` | **9 pass** |
| Extension typecheck + tests | **26 pass** |
| Artifact metadata `upstreamSha` | matches pin |
| Full OSS compile / Electron GUI / signed | **NOT RUN** / not claimed |

## Known limitations

- Host Node on this machine was `v22.14.0` while pin requires **24.22.3** — overlay path still green; Electron compile must use matching Node
- Electron installer remains **not claimed** (`BUILD_STATUS` success false)
- macOS/ARM still not claimed

## Acceptance residual

A clean runner with Node **24.22.3** can reproduce the selected upstream overlay from `UPSTREAM` + scripts. Full binary parity with Microsoft VS Code is **not** claimed.
