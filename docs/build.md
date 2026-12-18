# Build

## Pin

Always build against the SHA in [`UPSTREAM`](../UPSTREAM). Never “latest main” without updating the pin.

## Host requirements (from upstream 1.107.1)

| Tool | Required |
|------|----------|
| Node | **22.20.0** (`.nvmrc`) |
| npm | Bundled with Node |
| Python / native build tools | As required by Electron/`node-gyp` on your OS |
| Disk / RAM | Upstream recommends generous resources (Dev Container: ≥4 cores, 6–8 GB RAM) |

Official steps: [How to Contribute](https://github.com/microsoft/vscode/wiki/How-to-Contribute) for the same commit.

## Overlay build (this repo)

```powershell
# Windows PowerShell
cd D:\Project\AI-HUB-COMPONENTS\AI-HUB-IDE
.\scripts\fetch-upstream.ps1
.\scripts\apply-product.ps1
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```


```bash
# Linux/macOS
./scripts/fetch-upstream.sh
./scripts/apply-product.sh
./scripts/bundle-extension.sh
./scripts/build-dev.sh
```

Artifacts and digests land in `build-metadata/` (gitignored binaries; metadata JSON may be committed for a release).

## Platform claim policy

| Platform | Status |
|----------|--------|
| Windows x64 developer build | Attempted in this environment — see `build-metadata/BUILD_STATUS.md` |
| macOS | **Not built here** — do not claim |
| Linux | **Not built here** — do not claim |
| Signed installers | **Not produced** |

## Matrix (aspirational)

Document only. CI matrix may later build win/linux/mac; until green, keep claims honest.
