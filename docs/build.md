# Build

## Pin

Always build against the SHA in [`UPSTREAM`](../UPSTREAM). Never “latest main” without updating the pin.

## Host requirements (from upstream 1.151.0)

| Tool | Required |
|------|----------|
| Node | **24.22.3** (`.nvmrc`) |
| Full Code-OSS tree | **pnpm@12.26.0** (upstream `packageManager`) |
| Overlay / extension scripts | npm is fine for `extensions/ai-hub` |
| Python / native build tools | As required by Electron/`node-gyp` on your OS |
| Disk / RAM | Upstream recommends generous resources (Dev Container: ≥4 cores, 6–8 GB RAM) |

Official steps: [How to Contribute](https://github.com/microsoft/vscode/wiki/How-to-Contribute) for the same commit.

## Overlay build (this repo)

```powershell
# Windows PowerShell
cd D:\Project\AI-HUB-COMPONENTS\AI-HUB-IDE
.\scripts\fetch-upstream.ps1
.\scripts\apply-product.ps1
# apply-product merges overlay branding onto upstream product.json
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```


```bash
# Linux/macOS
./scripts/fetch-upstream.sh
./scripts/apply-product.sh
# apply-product merges overlay branding onto upstream product.json
./scripts/bundle-extension.sh
./scripts/build-dev.sh
```

Artifacts and digests land in `build-metadata/` (gitignored binaries; metadata JSON may be committed for a release).

## Platform claim policy

See [`docs/platform-support.md`](platform-support.md), [`desktop-distribution.md`](desktop-distribution.md), and [`build/platforms.json`](../build/platforms.json).

| Platform | Status |
|----------|--------|
| Linux x64 / Windows x64 **overlay-package** | CI-verified packaging only — **not** a desktop IDE install |
| Electron IDE installers (win/linux x64) | **Pipeline ready** (`electron-installer` workflow) — **not claimed** until clean VM smoke. Windows packaging needs SDK `signtool.exe` on PATH even for unsigned-preview, and must run `vscode-win32-x64-inno-updater` before Inno setup |
| macOS / ARM | **Unsupported** |
| Signed stable installers | Require OS signing secrets + claimed smoke — **not produced** here |

## Releases & updates

[`docs/release.md`](release.md) — channels, signing, SBOM, rollback/enterprise pin.
