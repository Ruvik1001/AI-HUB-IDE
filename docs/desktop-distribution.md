# Desktop distribution feasibility (Prompt 18)

Captured **2026-12-18**. Overlay archives are **not** user IDE installs.

## Matrix audit

| OS / arch | CI runner available | Continuous build feasible here | Installer format (upstream) | Signing path | Claim status |
|-----------|---------------------|--------------------------------|-----------------------------|--------------|--------------|
| Windows x64 | `windows-latest` | Pipeline yes; full compile heavy | Inno Setup `.exe` (`gulp vscode-win32-x64*`) | Authenticode (`WINDOWS_CERT_PFX` / HSM). Packaging still needs SDK `signtool.exe` on PATH. `@vscode/ripgrep` downloads need `GITHUB_TOKEN` or a prefetched release zip | **Installer not claimed** until clean VM smoke |
| Windows arm64 | `windows-11-arm` (limited) | Not continuous yet | Same family | Authenticode | **Unsupported** |
| Linux x64 | `ubuntu-latest` | Pipeline yes | `.tar.gz` + `.deb` / `.rpm` (no Flatpak/AppImage by default) | Repo GPG / cosign optional | **Installer not claimed** until clean VM smoke |
| Linux arm64 | `ubuntu-24.04-arm` | Not continuous yet | deb/rpm arm64 | Same | **Unsupported** |
| macOS x64 | `macos-13` | Possible; notarization gated | `.zip` / `.dmg` | Developer ID + notary | **Unsupported** |
| macOS arm64 | `macos-14` | Possible; notarization gated | universal or arm64 | Developer ID + notary | **Unsupported** |

## Runtime pins (must match `UPSTREAM`)

| Component | Value |
|-----------|-------|
| Code-OSS | tag/SHA in `UPSTREAM` |
| Node | **24.22.3** |
| Package manager (tree) | **pnpm@12.26.0** |
| Electron target | **43.8.13** |
| libc (Linux) | glibc as produced by upstream sysroot for that SHA — record in artifact metadata |

## What overlay CI proves vs installers

| Artifact | Proves | Does **not** prove |
|----------|--------|---------------------|
| `overlay-package` | Fetch + product + extension + gallery + metadata | Launchable desktop IDE, protocol handlers, uninstall |
| Electron installer (`.exe` / `.deb` / …) | Real user install surface | Only after install→launch→update→uninstall smoke on clean VM |

## Secrets (never in git)

| Secret | Use |
|--------|-----|
| `UPDATE_SIGNING_KEY_PEM` | Channel manifest Ed25519 |
| `WINDOWS_CERT_PFX` + `WINDOWS_CERT_PASSWORD` | Authenticode (optional) |
| `MACOS_CERTIFICATE` + Apple notary API key | macOS (future) |
| `LINUX_GPG_PRIVATE_KEY` | deb/rpm repo signing (optional) |

Without OS signing secrets → **`unsigned-preview` only**; label artifacts and refuse `stable` installer promote.
