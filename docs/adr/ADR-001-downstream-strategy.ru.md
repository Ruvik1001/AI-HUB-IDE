# ADR-001: Стратегия Code-OSS downstream для AI-HUB IDE

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

AI-HUB нужен брендированный desktop IDE, подключающийся к self-hosted API AI-HUB Platform. Поставка полного дерева Code-OSS внутри backend monorepo связала бы каденции релизов и создала риск misuse Microsoft Marketplace / брендинга. `01_REPOSITORIES_AND_SUBSYSTEMS.md` уже рекомендует отдельный репозиторий `ai-hub-ide`.

## Decision

1. **Overlay downstream (не вложенное дерево в git):** Этот репозиторий хранит product overlay, патчи, скрипты, docs и расширение AI-HUB. Upstream Code-OSS загружается при сборке в `.cache/vscode` (gitignore) по закреплённому SHA из `UPSTREAM`.
2. **Remotes:** `upstream` → `microsoft/vscode`; `origin` → `Ruvik1001/AI-HUB-IDE`.
3. **Модель веток:**
   - `main` — overlay + docs + extension (всегда собирается против закреплённого SHA)
   - `upstream/<tag>` — опциональная локальная tracking-ветка, когда разработчики тянут полную историю
   - Release tags: `ide-vX.Y.Z+oss.<upstream-tag>`
4. **Упаковка расширения:** First-party расширение в `extensions/ai-hub`, собирается как VSIX и/или копируется в Code-OSS `extensions/` как built-in на этапе image/build. Предпочтителен Extension API; без патчей core UI, если они не задокументированы в `patches/`.
5. **Галерея:** Open VSX **или** позже private/self-hosted gallery. **Не** использовать сервисы Microsoft Visual Studio Marketplace и проприетарные ассеты.
6. **Обновления:** Ручной sync на новые upstream tags через `scripts/sync-upstream.*`; каждый релиз IDE фиксирует SHA в `UPSTREAM` + `build-metadata/`.

## Alternatives

| Option | Why rejected / deferred |
|--------|-------------------------|
| Полный git fork с пушем всей истории vscode в origin | Огромный clone/push; сложнее для contributors, которым нужен только overlay |
| Вложенный `vendor/vscode`, закоммиченный в репо | Нарушает «no nested full copy»; раздувает соседство с backend |
| Electron shell только вокруг web UI | Теряется экосистема расширений Code-OSS / fidelity редактора |
| Только Marketplace VS Code + расширение | Использует продукт/Marketplace Microsoft; это не наш дистрибутив |

## Consequences

- Сборки требуют сетевой fetch upstream (или заранее заполненный cache).
- Конфликты патчей нужно разрешать на каждом upstream bump.
- Юридический review по-прежнему нужен для trademarks/icons (см. `docs/licensing.md`).

## Security impact

- Нет ключей API провайдеров в plaintext IDE; SecretStorage + server-side hub secrets.
- Telemetry по умолчанию выключена для product overlay AI-HUB.

## Revisit triggers

- Нужен долгоживущий fork с большим числом core-патчей
- Официальный pipeline публикации на Open VSX
- Multi-platform signed installers
