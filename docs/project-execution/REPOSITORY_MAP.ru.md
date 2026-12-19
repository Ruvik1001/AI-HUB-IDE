# Карта репозитория — AI-HUB-IDE (промпт 01)

**Русский** | [English](REPOSITORY_MAP.md)

Каноническая общая карта: `AI-HUB/docs/project-execution/REPOSITORY_MAP.md`.

Репозиторий — overlay: branding, scripts, extension, channels, installer pipelines. Полный vscode tree в git нет.

Overlay CI даёт пакет разработчика, не пользовательский installer. `claimed` пуст. Extension `ai-hub` 0.5.4. Local Runtime живёт в Hub; IDE только HTTP-клиент.

Upstream bump: `write-upstream-pin.mjs`, `fetch-upstream.*`, `apply-product.*`. Имена `sync-upstream.*` из ADR в дереве отсутствуют.

Контракт: `docs/contracts/HUB_IDE_CONTRACT.json`.
