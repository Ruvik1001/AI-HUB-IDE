# ADR-002: Open VSX как единственная галерея расширений

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

FAQ Microsoft указывает, что Visual Studio Marketplace предназначен только для семейства Visual Studio; альтернативные продукты Code - OSS не должны к нему обращаться. AI-HUB IDE нужна законная галерея.

## Decision

Использовать URL **Open VSX** (`https://open-vsx.org`) в `product.json` `extensionsGallery`, по адаптеру Eclipse Open VSX, документированному для VS Code-совместимых редакторов. Бандлить только allowlisted first-party `ai-hub.ai-hub`. Не предустанавливать популярные расширения Marketplace.

## Alternatives

| Option | Outcome |
|--------|---------|
| Visual Studio Marketplace | **Rejected** — ToS / FAQ запрещают для forks |
| No gallery | Возможно, но плохой UX; отложено как режим org lockdown через empty override |
| Self-hosted Open VSX | Допустимо как будущий overlay с теми же ключами на private host |

## Consequences

- Доступность расширений отличается от stock VS Code.
- Публикация расширения AI-HUB требует onboarding publisher на Open VSX.
- CI должен падать, если URL Marketplace снова появятся в product.json.

## Revisit triggers

- Eclipse меняет URL API Open VSX
- Организация требует только air-gapped private registry
