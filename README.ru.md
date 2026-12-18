# AI-HUB IDE

**Downstream Code - OSS** для платформы [AI-HUB](https://github.com/Ruvik1001/AI-HUB).

Этот репозиторий — **downstream Code-OSS**: брендинг, скрипты, документация, расширение **AI-HUB** и pipeline Electron-installer. Полное дерево `microsoft/vscode` в git **не** вендорится. Upstream загружается в `.cache/vscode` по SHA из [`UPSTREAM`](UPSTREAM).

**Overlay CI ≠ установщик desktop IDE.** Пользовательская установка — только после артефактов `build-electron-installer.*` и записи в `desktop_installers.claimed`. См. [`docs/install-guide.ru.md`](docs/install-guide.ru.md).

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

## Для кого

Контрибьюторы Code-OSS downstream + операторы pilot. **Не** Microsoft VS Code / Marketplace. Без коммерческого SLA ([docs/community/SUPPORT.ru.md](docs/community/SUPPORT.ru.md)).

## Non-goals

- Без брендинга Microsoft VS Code, Marketplace и проприетарных бинарников
- Без выноса бизнес-логики бэкенда AI-HUB в редактор
- Без заявлений о поддержке платформ без реальной сборки и smoke-теста

## Быстрый старт (для разработчиков)

1. ADR-001 · pin в [`UPSTREAM`](UPSTREAM) (**1.151.0**)
2. Только extension: `.\scripts\dev_check.ps1`
3. Полный overlay: [`docs/build.ru.md`](docs/build.ru.md)

```powershell
.\scripts\fetch-upstream.ps1
.\scripts\apply-product.ps1
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```

Live UI screenshots текущего desktop билда — **NOT RUN**.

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
| [docs/community/OSS_READINESS.ru.md](docs/community/OSS_READINESS.ru.md) | Community / legal readiness |
| [CONTRIBUTING.ru.md](CONTRIBUTING.ru.md) | Участие |
| [MAINTAINERS.ru.md](MAINTAINERS.ru.md) | Ownership |
| [SECURITY.ru.md](SECURITY.ru.md) | Уязвимости |

**Галерея:** только Open VSX — никогда Visual Studio Marketplace.

## Расширение

Исходники: [`extensions/ai-hub`](extensions/ai-hub). JWT в **SecretStorage**; ключи провайдеров на сервере.

## Участие

[CONTRIBUTING.ru.md](CONTRIBUTING.ru.md) · [CODE_OF_CONDUCT.ru.md](CODE_OF_CONDUCT.ru.md) · [docs/community/](docs/community/)

## Лицензия

MIT для overlay. Upstream Code-OSS — MIT. См. [docs/licensing.ru.md](docs/licensing.ru.md).
