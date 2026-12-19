# Changelog (AI-HUB IDE overlay)

Extension-specific notes: [`extensions/ai-hub/CHANGELOG.md`](extensions/ai-hub/CHANGELOG.md).

## [Unreleased]

### Production IDE

- Strip Copilot runtime leftovers and route Chat/onboarding commands to `aihub.openChat`
- Rebrand Code-OSS UI strings; overlay CI greps packaged UI for leftover VS Code / Copilot product copy
- Local Runtime detect/start, consented model download, and explicit Load from the IDE
- Opt-in local prompt translation with token-savings metrics; fail open if Runtime is unavailable
- Wait and monitor modes for durable Hub tasks
- Independent versions: IDE `0.2.4-preview`, extension `0.6.0`
- Built-in Copilot/Chat chrome is disabled; AI-HUB chat is the IDE chat surface
- Prompt translation uses the authenticated Local Runtime client
- Release checksums are computed after manifest signing so `release.json` verifies on re-download
- Preview GitHub Release attaches `aihub-ide-setup.exe`, `aihub-ide-setup.deb`, and source archives

### Windows installer build

- Merge branding onto upstream Code-OSS `product.json` instead of replacing it
- Do not mark the OSS distribution `quality: stable` (that path requires AppX context-menu metadata)
- Put Windows SDK `signtool.exe` on PATH so unsigned-preview packaging can finish without Authenticode secrets
- Omit `quality` entirely so Code-OSS skips Node compile-cache generation, which launches the packaged GUI
- Authenticate `@vscode/ripgrep` GitHub downloads and prefetch the prebuilt archive so installer `pnpm install` is not blocked by unauthenticated API 403s
- Run `vscode-win32-x64-inno-updater` before Inno setup so `tools/inno_updater.exe` is present in the packaged payload
- Keep `builtInExtensionsEnabledWithAutoUpdates` as an empty array so the installed CLI can install VSIX packages
- Keep a required `defaultChatAgent` stub so Code-OSS 1.151.0 onboarding can start the workbench, without GitHub Copilot IDs or endpoints
- Strip the upstream `extensions/copilot` folder from packaged payloads so the installer does not ship Copilot as a default component

### Windows installer build

- Build the `vscode-win32-x64` payload before Inno user/system setup
- Collect only `*Setup*.exe`; a plain editor binary is not treated as an installer

### Release engineering

- Independent IDE product version `0.1.0-preview` (`IDE_VERSION`); Code-OSS `1.151.0` remains the host pin
- Release workflow requires CI/Overlay on the exact SHA, builds and verifies the VSIX, and refuses to overwrite an existing GitHub Release

### Extension VSIX packaging

- Fix VSIX entrypoint `./out/src/extension.js` and include compiled runtime modules
- Pin `@vscode/vsce@3.7.1`; CI packages from the lockfile and verifies archive contents

### Community / OSS (Prompt 22)

- CONTRIBUTING, CODE_OF_CONDUCT, MAINTAINERS, community support/triage/cadence/deprecation docs
- GitHub Issue/PR templates; `scripts/dev_check.*` one-command extension path
- OSS readiness checklist (honest Partial on signed stable / live screenshots)
