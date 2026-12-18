# Upstream baseline (feasibility)

Зафиксировано **2026-12-18** против `microsoft/vscode`.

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

## Build / test (из upstream How to Contribute + package.json)

Upstream документирует contribution/build в wiki: [How to Contribute](https://github.com/microsoft/vscode/wiki/How-to-Contribute).

Типичный поток для этого pin (сверяйте с wiki для того же SHA):

1. Node **22.20.0** (из `.nvmrc`)
2. `npm ci` / `npm install` в корне репозитория (выполняются preinstall/postinstall scripts)
3. Native toolchains, как требуют Electron/`node-gyp` на хост-ОС
4. `npm run compile` или `npm run watch`
5. Запуск через `./scripts/code.sh` / `scripts/code.bat`

**Не** используйте брендированные установщики Microsoft VS Code или Marketplace, чтобы закрыть этот baseline.

## Supported platforms (upstream)

Upstream собирает Windows / macOS / Linux. **AI-HUB IDE заявляет только платформы, которые этот проект реально собрал и smoke-протестировал** (см. `docs/build.md`).

## Extension gallery (upstream)

`product.json` в продукте Microsoft **VS Code** указывает на сервисы Marketplace. Defaults Code - OSS **не** дают права на Microsoft Marketplace. AI-HUB IDE должен настроить Open VSX / none / private gallery — никогда endpoints Marketplace.

## Security policy

Сообщения о безопасности upstream: см. `SECURITY.md` в репозитории vscode. Проблемы безопасности AI-HUB IDE, специфичные для дистрибутива → SECURITY.md этого репозитория; дефекты upstream → канал Microsoft.
