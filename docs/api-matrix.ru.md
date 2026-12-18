# IDE ↔ Platform API matrix

AI-HUB IDE (и bundled расширение) обновляются **независимо** от сервера AI-HUB Platform. Совместимость согласуется в runtime.

## Contract

| Client | Min API surface | Auth | Notes |
|--------|-----------------|------|-------|
| Extension `0.5.x` | `/api/v1` | JWT в SecretStorage | См. platform `docs/operations/COMPATIBILITY_MATRIX.md` |
| Live probes | `/livez`, `/readyz`, `/health` | none | Connection diagnostics |
| Capabilities | `/api/v1/product/capabilities` | может требовать auth | Подсказка версии продукта (~`0.2.0-pilot`) |

## Rules

1. Выпуск новой сборки IDE **не** требует однодневного релиза Platform.
2. Выпуск новой сборки Platform не должен ломать клиентов `/api/v1` из matrix без expand/contract migration.
3. При несовместимом или недоступном API расширение показывает **actionable** сообщение (Output «AI Hub» + error toast) — никогда silent failure.
4. Enterprise может закреплять канал/версию IDE отдельно от digests образов сервера.

## Incompatibility UX

| Condition | User-facing action |
|-----------|--------------------|
| `livez` unreachable | Проверить `aihub.apiUrl`, VPN, процесс сервера |
| `readyz` not ready | Дождаться DB/migrations; см. docs деплоя Platform |
| capabilities version далеко от pilot | Обновить Platform или закрепить более старое расширение |
| host `engines.vscode` слишком старый | Обновить AI-HUB IDE / Code-OSS host |

Реализовано в `extensions/ai-hub/src/connection.ts` и `compat.ts`.
