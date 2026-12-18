# Upstream baseline (feasibility)

Captured **2026-12-18** against `microsoft/vscode`.

## Pin

| Field | Value |
|-------|-------|
| Repo | https://github.com/microsoft/vscode |
| Tag | `1.107.1` |
| Commit SHA | `994fd12f8d3a5aa16f17d42c041e5809167e845a` |
| Commit date | 2025-12-17T13:53:50Z |
| License | MIT (`LICENSE.txt`) |
| Product name (upstream OSS) | Code - OSS |
| `.nvmrc` | `22.20.0` |
| Electron (devDependency) | `39.2.3` |
| Package scripts | npm + gulp (`npm run compile`, `npm run watch`, …) |

## Build / test (from upstream How to Contribute + package.json)

Upstream documents contribution/build in the wiki: [How to Contribute](https://github.com/microsoft/vscode/wiki/How-to-Contribute).

Typical flow for this pin (verify against wiki for the same SHA):

1. Node **22.20.0** (from `.nvmrc`)
2. `npm ci` / `npm install` at repo root (preinstall/postinstall scripts run)
3. Native toolchains as required by Electron/`node-gyp` on the host OS
4. `npm run compile` or `npm run watch`
5. Launch via `./scripts/code.sh` / `scripts/code.bat`

**Do not** use Microsoft VS Code branded installers or Marketplace to satisfy this baseline.

## Supported platforms (upstream)

Upstream builds Windows / macOS / Linux. **AI-HUB IDE claims only platforms that this project has actually built and smoke-tested** (see `docs/build.md`).

## Extension gallery (upstream)

`product.json` in Microsoft’s **VS Code** product points at Marketplace services. Code - OSS defaults do **not** entitle us to Microsoft Marketplace. AI-HUB IDE must configure Open VSX / none / private gallery — never Marketplace endpoints.

## Security policy

Upstream security reporting: see `SECURITY.md` in the vscode repository. AI-HUB IDE security issues that are distribution-specific → this repo’s SECURITY.md; upstream defects → Microsoft’s channel.
