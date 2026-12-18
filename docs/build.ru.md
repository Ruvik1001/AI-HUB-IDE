# Build

## Pin

Всегда собирайте против SHA из [`UPSTREAM`](../UPSTREAM). Никогда не используйте «latest main» без обновления pin.

## Требования к хосту (из upstream 1.107.1)

| Tool | Required |
|------|----------|
| Node | **22.20.0** (`.nvmrc`) |
| npm | В комплекте с Node |
| Python / native build tools | Как требует Electron/`node-gyp` на вашей ОС |
| Disk / RAM | Upstream рекомендует щедрые ресурсы (Dev Container: ≥4 cores, 6–8 GB RAM) |

Официальные шаги: [How to Contribute](https://github.com/microsoft/vscode/wiki/How-to-Contribute) для того же commit.

## Overlay build (этот репозиторий)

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

Артефакты и digests попадают в `build-metadata/` (бинарники в gitignore; metadata JSON может коммититься для релиза).

## Политика заявлений о платформах

См. [`docs/platform-support.md`](platform-support.md) и [`build/platforms.json`](../build/platforms.json).

| Platform | Status |
|----------|--------|
| Linux x64 / Windows x64 **overlay-package** | **Claimed** — чистый CI smoke (`overlay-build` workflow) |
| Electron IDE installers | **Not claimed** — только unsigned preview, когда есть credentials/build |
| macOS / ARM | **Not claimed** |
| Signed stable installers | **Not produced** (нет credentials для подписи) |

## Releases & updates

[`docs/release.md`](release.md) — каналы, подпись, SBOM, rollback/enterprise pin.
