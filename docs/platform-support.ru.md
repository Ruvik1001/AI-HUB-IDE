# Platform support

## Policy

Рекламировать можно только платформы, помеченные как **claimed** в [`build/platforms.json`](../build/platforms.json). Claims требуют зелёного clean-CI overlay smoke на этой OS/arch. Полные Electron installers — **отдельный** claim и сейчас **не** рекламируются.

## Claimed (минимальный verified set)

| Platform | Artifact | CI | Electron installer | Signing |
|----------|----------|----|--------------------|---------|
| `linux-x64` | overlay-package | smoke на `ubuntu-latest` | **No** | unsigned-preview до появления credentials |
| `windows-x64` | overlay-package | smoke на `windows-latest` | **No** | unsigned-preview до появления credentials |

## Not claimed (не рекламировать)

- macOS (`darwin-x64`, `darwin-arm64`) — нет clean CI/smoke; нет credentials notarization
- `linux-arm64`, `windows-arm64`
- Любые signed/notarized Electron `.exe` / `.dmg` / `.AppImage` как **stable**

## Расширение matrix

1. Добавить runner + smoke в CI.
2. Пройти install/upgrade tests на чистой VM (см. `docs/release.md`).
3. Обновить `build/platforms.json` `claimed[]` и этот документ в **одном** PR.
4. Только после этого упоминать платформу в README/marketing.

## Toolchain

Закреплено в [`UPSTREAM`](../UPSTREAM): Node **22.20.0**, Electron **39.2.3**, Code - OSS **1.107.1** (`994fd12f…`). Сборки должны использовать этот pin — никогда floating `main`.
