# Build

## Pin

Всегда собирайте против SHA из [`UPSTREAM`](../UPSTREAM). Никогда не используйте «latest main» без обновления pin.

## Требования к хосту (из upstream 1.151.0)

| Tool | Required |
|------|----------|
| Node | **24.22.3** (`.nvmrc`) |
| Полное дерево Code-OSS | **pnpm@12.26.0** |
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
# apply-product сливает overlay-брендинг с upstream product.json
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```


```bash
# Linux/macOS
./scripts/fetch-upstream.sh
./scripts/apply-product.sh
# apply-product сливает overlay-брендинг с upstream product.json
./scripts/bundle-extension.sh
./scripts/build-dev.sh
```

Артефакты и digests попадают в `build-metadata/` (бинарники в gitignore; metadata JSON может коммититься для релиза).

## Политика заявлений о платформах

См. [`docs/platform-support.md`](platform-support.md) и [`build/platforms.json`](../build/platforms.json).

| Platform | Status |
|----------|--------|
| Linux x64 / Windows x64 **overlay-package** | Только CI/dev packaging — **не** desktop IDE install |
| Electron IDE installers (win/linux x64) | Pipeline готов — **не claimed** без clean VM smoke. Windows packaging требует `signtool.exe` из SDK в PATH даже для unsigned-preview и задачу `vscode-win32-x64-inno-updater` до Inno setup |
| macOS / ARM | **Unsupported** |
| Signed stable installers | Нужны signing secrets + smoke — здесь **не produced** |

## Releases & updates

[`docs/release.md`](release.md) — каналы, подпись, SBOM, rollback/enterprise pin.
