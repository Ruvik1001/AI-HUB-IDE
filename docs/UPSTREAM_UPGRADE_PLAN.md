# Upstream upgrade plan — Code-OSS pin bump

**Plan date (UTC):** 2026-12-18  
**Status:** **APPLIED** 2026-12-18 (overlay-only repo; zero `patches/*.patch`) — see `build-metadata/upstream-diff-report.md`  
**Do not claim:** full Electron IDE installer, signed stable, macOS/ARM, Marketplace.

## 1. Actual upstream state (queried at plan time)

| Source | Result |
|--------|--------|
| GitHub releases (stable, non-prerelease) | Latest: **`1.151.0`** published `2026-12-15T13:29:50Z` |
| Prior stables observed | `1.150.0`, `1.149.1`, `1.149.0`, … |
| Tag object | Lightweight tag → commit **`b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97`** |
| Commit verification (GitHub API) | `verified: true`, `reason: valid` (GitHub signed merge) |
| Commit date | `2026-12-15T06:14:44Z` |
| Repo security advisories (open listing) | **30** advisories; recent High GHSAs dated **2026-12-08** and **2026-11-10** (Markdown preview, terminal suggestions, task tools, agent network, serve-web, MCP, etc.) |
| Chromium/Electron example | **CVE-2026-2441** (Chromium UAF, KEV) required Electron ≥ **39.6.0** in Feb 2026 — current pin still on **39.2.3** |

### Current pin (before apply)

| Field | Value |
|-------|-------|
| Tag | `1.107.1` |
| SHA | `994fd12f8d3a5aa16f17d42c041e5809167e845a` |
| Node (`.nvmrc`) | `22.20.0` |
| Package manager | npm + gulp |
| Electron | `39.2.3` (`devDependencies.electron`) |
| Distro commit | `0a18739abab6297f022e9a1c870feefe54bf8197` |
| Downstream patches | **None** (`patches/` empty by policy) |

### Candidate pin (selected)

| Field | Value |
|-------|-------|
| Tag | **`1.151.0`** (latest suitable **stable** numeric tag at query time) |
| SHA | **`b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97`** |
| Node | **`24.22.3`** |
| Package manager | **`pnpm@12.26.0`** (`packageManager` field) |
| Electron target | **`43.8.13`** (root `package.json` npm `target`; `devDependencies.electron` removed upstream) |
| Distro | `1fb53f712bdf49f79d6e05cca6f41e4379d77a42` |
| License | MIT (`LICENSE.txt`) unchanged |

**Selection rationale:** Prefer current stable for security backlog (many High GHSAs + Electron/Chromium lag on 1.107.1). Overlay repo has **no core patches**, so rebase risk is branding/product.json + toolchain docs/CI — not patch conflict. Stepwise minors (`1.108`…`1.150`) would multiply fetch cost without reducing overlay surface.

**Rejected alternatives:** Insiders / `main` tip (not stable); staying on `1.107.1` (known Electron/CVE lag + GHSA gap).

## 2. Delta risk assessment

| Area | Risk | Notes |
|------|------|-------|
| Extension host / API | Medium | Host jumps ~44 minor versions; bundled extension `engines.vscode` is `^1.90.0` (still allows 1.151). Re-run extension typecheck/tests. |
| Electron / Chromium | High → mitigated by bump | 39.2.3 → **43.8.13** target; addresses long security lag. Full Electron compile remains **not claimed**. |
| Node / native | High for Electron builds | 22.20.0 → **24.22.3**; overlay CI + extension must use Node 24.22.3. |
| Build tooling | High for full OSS tree | Upstream **npm → pnpm**; overlay scripts still only fetch/apply product — document pnpm for anyone compiling Code-OSS. |
| `product.json` | Low–medium | Re-apply AI-HUB overlay after fetch; re-run gallery guard (Open VSX only; no Marketplace). |
| Telemetry / update URLs | Low | Keep `enableTelemetry: false`, empty `updateUrl` until own channel verified. |
| License / notices | Low | MIT unchanged; refresh `ThirdPartyNotices.txt` pin stanza; full OSS notices still require compile-time append (**NOT** invent Electron tree notices). |
| Patch surface | None | No `*.patch` to rebase. |

## 3. Apply checklist (atomic)

1. Write this plan (done) — then update `UPSTREAM` (tag+SHA+date+Node+Electron target+pnpm+distro) in one commit-ready edit.
2. Add/refresh root `.nvmrc` → `24.22.3`; align overlay `package.json` `engines.node` and CI `setup-node`.
3. Update `scripts/write-upstream-pin.mjs` to record Electron from `target` when `devDependencies.electron` absent; note `PACKAGE_MANAGER=pnpm`.
4. Refresh docs: `upstream-baseline`, `upstream-sync`, `build`, cadence policy.
5. `fetch-upstream` → verify `HEAD == UPSTREAM_SHA` → `apply-product` → gallery check → extension tests → overlay smoke.
6. Produce diff report (pin before/after + product overlay confirm).
7. **Do not** claim Electron installer success unless BUILD_STATUS proves it.

## 4. Test plan / honesty

| Test | Expected this environment |
|------|---------------------------|
| Clean fetch + SHA verify | RUN (scripts) |
| Apply product overlay + gallery guard | RUN |
| Extension typecheck/unit | RUN |
| Overlay smoke (claimed linux/win package path) | RUN locally windows script |
| Full Code-OSS `pnpm` compile / Electron GUI smoke | **NOT RUN** unless disk/time allow — document |
| Updater E2E against live channel | Unit only / **NOT RUN** live |
| Signed promote | **NOT RUN** (no credentials) |

## 5. Cadence (post-apply policy)

See [`docs/upstream-cadence.md`](upstream-cadence.md) (created with apply).

## 6. Go / no-go

**GO** to apply pin + docs + CI Node bump + overlay verification.  
**NO-GO** on advertising Electron installers or “fully synced binary” without green compile evidence.
