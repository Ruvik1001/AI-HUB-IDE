# AI-HUB IDE

**Downstream Code - OSS** для платформы [AI-HUB](https://github.com/Ruvik1001/AI-HUB).

Этот репозиторий — **overlay**: продуктовый брендинг, скрипты sync/build, документация и first-party расширение **AI-HUB**. Полное дерево `microsoft/vscode` в git **не** вендорится. Upstream загружается при сборке в `.cache/vscode` по SHA, зафиксированному в [`UPSTREAM`](UPSTREAM).

**Локальная раскладка:** сосед платформенного репозитория в `AI-HUB-COMPONENTS/`:

```text
AI-HUB-COMPONENTS/
├── AI-HUB/          # platform monorepo
└── AI-HUB-IDE/      # this repository (Code-OSS downstream overlay)
```


## Remotes

| Remote | URL |
|--------|-----|
| `origin` | https://github.com/Ruvik1001/AI-HUB-IDE.git |
| `upstream` | https://github.com/microsoft/vscode.git |

## Non-goals

- Без брендинга Microsoft VS Code, Marketplace и проприетарных бинарников
- Без выноса бизнес-логики бэкенда AI-HUB в редактор
- Без заявлений о поддержке платформ без реальной сборки и smoke-теста

## Быстрый старт (для разработчиков)

1. Прочитать [`docs/adr/ADR-001-downstream-strategy.md`](docs/adr/ADR-001-downstream-strategy.md)
2. Закрепить pin в [`UPSTREAM`](UPSTREAM) (сейчас Code - OSS **1.107.1**)
3. Следовать [`docs/build.md`](docs/build.md)

```powershell
.\scripts\fetch-upstream.ps1
.\scripts\apply-product.ps1
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```

## Документация

У каждого документа есть русская версия `*.ru.md` рядом с английским (проверка: `python scripts/check_docs_ru.py`).

| Doc | Назначение |
|-----|---------|
| [docs/upstream-baseline.ru.md](docs/upstream-baseline.ru.md) | Feasibility pin |
| [docs/gap-analysis.ru.md](docs/gap-analysis.ru.md) | Разрывы OSS vs продукт |
| [docs/upstream-sync.ru.md](docs/upstream-sync.ru.md) | Каденция upstream + security sync |
| [docs/build.ru.md](docs/build.ru.md) | Инструкции по сборке |
| [docs/platform-support.ru.md](docs/platform-support.ru.md) | Только заявленные OS/arch |
| [docs/release.ru.md](docs/release.ru.md) | Каналы, подпись, SBOM, обновления |
| [docs/api-matrix.ru.md](docs/api-matrix.ru.md) | Совместимость IDE ↔ Platform |
| [docs/extensions.ru.md](docs/extensions.ru.md) | Галерея Open VSX + allowlist |
| [docs/privacy.ru.md](docs/privacy.ru.md) | Политика telemetry / SecretStorage |
| [docs/policy/oss-vs-marketplace.ru.md](docs/policy/oss-vs-marketplace.ru.md) | Отличия по FAQ Microsoft |
| [docs/licensing.ru.md](docs/licensing.ru.md) | Лицензия + открытые вопросы |
| [docs/patch-list.ru.md](docs/patch-list.ru.md) | Патчи ядра (для MVP нет) |
| [docs/smoke-test.ru.md](docs/smoke-test.ru.md) | Smoke-чеклист |
| [docs/releases/RC_POINTER.ru.md](docs/releases/RC_POINTER.ru.md) | Указатель на RC-отчёт Platform+IDE |

**Галерея:** только Open VSX — никогда Visual Studio Marketplace.

## Расширение

Исходники: [`extensions/ai-hub`](extensions/ai-hub). Подключается к AI-HUB Platform через публичные Extension API; JWT в **SecretStorage**; ключи провайдеров остаются на сервере.

## Лицензия

MIT для кода overlay. Upstream Code - OSS остаётся MIT — сохраняйте notices в каждом релизе.
