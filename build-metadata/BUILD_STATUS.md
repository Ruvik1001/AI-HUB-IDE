# Build status (honest)

Capture date (UTC): **2026-12-18** (Prompt 18 desktop installers).

## Environment

- host_node (system): often ≠ pin; portable Node **24.22.3** used for Electron attempt
- upstream_sha: `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` (tag `1.151.0`)
- electron_target: **43.8.13**
- package_manager (tree): **pnpm@12.26.0**
- electron_installer success: **false** (see `ELECTRON_INSTALLER_STATUS.md`)
- overlay success: **true** when smoke scripts pass (not a user IDE install)

## Overlay (CI/dev)

Fetch + product + extension + gallery + metadata — **not** marketable as desktop IDE.

## Electron installer blockers (this host)

1. `@vscode/deviceid` requires Spectre-mitigated MSVC libs (MSB8040)
2. No Authenticode / Apple notary / Linux GPG secrets → unsigned-preview only even if build succeeds
3. Clean VM install/launch/update/uninstall smoke **NOT RUN**

## Reproduce

```powershell
# Overlay (not an installer)
.\scripts\ci-smoke-overlay.ps1

# Electron installer (needs Node 24.22.3 + Spectre libs)
.\scripts\build-electron-installer.ps1
```

Or dispatch `.github/workflows/electron-installer.yml`.
