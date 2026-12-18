# Upstream / downstream diff report — 2026-12-18

## Pin delta

| Field | Before | After |
|-------|--------|-------|
| Tag | `1.107.1` | `1.151.0` |
| SHA | `994fd12f8d3a5aa16f17d42c041e5809167e845a` | `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` |
| Node | `22.20.0` | `24.22.3` |
| Package manager | npm | `pnpm@12.26.0` |
| Electron | `39.2.3` | target `43.8.13` |
| Distro | `0a18739a…` | `1fb53f71…` |
| Commit verified (API) | (prior capture) | `true` / `valid` |

## Downstream surface

| Item | Result |
|------|--------|
| `patches/*.patch` | **0** (unchanged) |
| Product overlay | Re-applied; name **AI-HUB IDE**; Open VSX; no Marketplace URL |
| Telemetry | `enableTelemetry: false` |
| Extension `engines.vscode` | `^1.90.0` (compatible with 1.151 host) |
| ThirdPartyNotices | Pin stanza updated to 1.151.0 SHA |

## Verification run (this host)

| Step | Result |
|------|--------|
| Clean fetch empty cache | **PASS** — HEAD=`b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` |
| Apply product + gallery | **PASS** |
| Patch surface | **PASS** (`patch_surface_stable`) |
| Updater unit tests | **PASS** (9) |
| Extension typecheck/tests | **PASS** (26) |
| Bundle + artifact metadata | **PASS** (`upstreamSha` matches pin) |
| Host Node vs required | **WARN** — runner `v22.14.0`, required `24.22.3` (overlay scripts OK; full Electron compile **NOT** claimed) |
| Full Code-OSS pnpm/Electron GUI | **NOT RUN** |
| Live updater channel | **NOT RUN** |
