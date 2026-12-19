# Upstream sync

## Remotes

```bash
git remote -v
# origin    https://github.com/Ruvik1001/AI-HUB-IDE.git
# upstream  https://github.com/microsoft/vscode.git
```

Этот репозиторий **не** вендорит полное дерево Code-OSS. Sync = bump pin → обновить `.cache/vscode` → заново применить overlay/patches → build/test matrix → RC.

## Cadence

Политика: [`upstream-cadence.ru.md`](upstream-cadence.ru.md) / [`upstream-cadence.md`](upstream-cadence.md).

| Track | Trigger | Branch | Goal |
|-------|---------|--------|------|
| Planned | Manual / monthly (≤14д после нового stable) | `sync/oss-<tag>` | Новый upstream stable tag |
| Security | Advisory / critical CVE (цель ≤72ч) | `sync/security-<date>` | Ускоренный путь (см. ниже) |
| Weekly probe | Schedule | report-only | Обнаружить новые теги; без auto-merge |

## Planned sync procedure

1. Выбрать upstream **tag** (предпочтительно `X.Y.Z`, не Insiders).
2. Записать SHA: `git ls-remote --tags https://github.com/microsoft/vscode.git | grep 'refs/tags/X.Y.Z$'`
3. Открыть ветку `sync/oss-X.Y.Z` от `main`.
4. Обновить [`UPSTREAM`](../UPSTREAM) (tag, SHA, date, node, electron из `.nvmrc` / `package.json` этого тега).
5. `scripts/fetch-upstream.*` → checkout точного SHA.
6. `scripts/apply-product.*` → слияние overlay `product/product.json` с upstream `product.json`.
7. Применить `patches/*.patch` по порядку; при ошибке **остановиться** и приложить conflict report (не выпускать half-patched).
8. Запустить claimed-platform CI matrix + `compare-patch-surface.mjs`.
9. Если число патчей выросло неожиданно, обновлять baseline только после review.
10. Открыть PR → merge → тег release candidate `ide-rc…+oss.<tag>` → promote через `docs/release.md`.

Автоматизация: [`.github/workflows/upstream-sync.yml`](../.github/workflows/upstream-sync.yml) (`workflow_dispatch` + weekly tag probe).

## Conflict report (обязателен при сбое)

Записать `build-metadata/sync-conflict-report.md` с:

- Целевой tag/SHA
- ID патча, который упал
- stderr `git apply` / `patch`
- Решение: drop patch / rewrite / block release

## Security update flow (ускоренный)

Workflow: [`.github/workflows/security-update.yml`](../.github/workflows/security-update.yml)

1. Ветка `sync/security-YYYYMMDD` от `main`.
2. Закрепить **только** минимальный upstream tag/SHA с фиксом (можно пропускать промежуточные minors, если есть cherry-pick/tag).
3. Пропустить nightly/channel noise; всё равно запускать gallery guard, patch-surface, тесты расширения, claimed overlay smokes.
4. Предпочтительно сначала выпустить **preview**; promote **stable** после подписи + короткого soak.
5. Указать ссылку на CVE/advisory в теле PR; уведомлять владельцев Platform только если меняется API matrix (обычно только IDE).

## Patch surface signal

`scripts/compare-patch-surface.mjs` валит CI, когда `patches/*.patch` или документированные active rows растут сверх `AIHUB_PATCH_MAX_GROWTH` (по умолчанию **0**) относительно `build/patch-surface-baseline.json`.

## IDE vs Platform

Bumps upstream Code-OSS не поднимают AI-HUB Server. Держите API matrix (`docs/api-matrix.md`) green; `engines.vscode` расширения должен оставаться совместим с новой версией хоста.
