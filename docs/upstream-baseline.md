# Upstream baseline (feasibility)

Captured **2026-12-18** against `microsoft/vscode` (see `docs/UPSTREAM_UPGRADE_PLAN.md`).

## Pin

| Field | Value |
|-------|-------|
| Repo | https://github.com/microsoft/vscode |
| Tag | `1.151.0` |
| Commit SHA | `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` |
| Commit date | 2026-12-15T06:14:44Z |
| Commit signature (GitHub API) | verified=`true` reason=`valid` |
| License | MIT (`LICENSE.txt`) |
| Product name (upstream OSS) | Code - OSS |
| `.nvmrc` | `24.22.3` |
| Package manager | `pnpm@12.26.0` (`packageManager`) |
| Electron (npm `target`) | `43.8.13` |
| Distro commit | `1fb53f712bdf49f79d6e05cca6f41e4379d77a42` |

## Build / test (from upstream How to Contribute + package.json)

Upstream documents contribution/build in the wiki: [How to Contribute](https://github.com/microsoft/vscode/wiki/How-to-Contribute).

Typical flow for this pin (verify against wiki for the same SHA):

1. Node **24.22.3** (from `.nvmrc`)
2. Enable Corepack / use **pnpm@12.26.0** at repo root (`packageManager` field)
3. Native toolchains as required by Electron/`node-gyp` on the host OS
4. Upstream compile scripts (`pnpm` + gulp as documented for this SHA)
5. Launch via upstream `./scripts/code.sh` / `scripts/code.bat`

**Overlay-only path (this repo):** `fetch-upstream` → `apply-product` → extension bundle — does **not** require a full Electron compile for claimed overlay-package artifacts.

**Do not** use Microsoft VS Code branded installers or Marketplace to satisfy this baseline.

## Supported platforms (upstream)

Upstream builds Windows / macOS / Linux. **AI-HUB IDE claims only platforms that this project has actually built and smoke-tested** (see `docs/build.md`).

## Extension gallery (upstream)

`product.json` in Microsoft’s **VS Code** product points at Marketplace services. Code - OSS defaults do **not** entitle us to Microsoft Marketplace. AI-HUB IDE must configure Open VSX / none / private gallery — never Marketplace endpoints.

## Security policy

Upstream security reporting: see `SECURITY.md` in the vscode repository. AI-HUB IDE security issues that are distribution-specific → this repo’s SECURITY.md; upstream defects → Microsoft’s channel.
