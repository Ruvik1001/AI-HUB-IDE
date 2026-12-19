# IDE ↔ Platform API matrix

AI-HUB IDE (и bundled расширение) обновляются **независимо** от сервера AI-HUB Platform. Совместимость согласуется в runtime.

**SoT:** [contracts/HUB_IDE_CONTRACT.json](contracts/HUB_IDE_CONTRACT.json) (идентичная копия в AI-HUB Platform). Строки матрицы — **проверенные** пины.

## Contract

| Client | Version | Min API surface | Auth | Notes |
|--------|---------|-----------------|------|-------|
| Extension | `0.5.4` (prev best-effort `0.5.3`) | `/api/v1` | JWT в SecretStorage; refresh + logout revoke | Секреты провайдеров только на сервере |
| IDE product | `0.1.0-preview` (`IDE_VERSION`) | `/api/v1` через extension | — | Независимо от Backend; не равно pin Code-OSS |
| Host (рекомендуемый) | Code-OSS `1.151.0` | `engines.vscode ^1.90.0` | — | Node 24.22.3 / Electron 43.8.13; pin ≠ версия IDE |
| Hub product | `0.2.0`–`0.3.99` | `/api/v1` | — | Текущий RC `0.2.0-pilot` |
| Local Runtime | `0.1.0` | loopback runtime API `1.0.0` | device token | Независимо от версии продукта IDE |
| Live probes | — | `/livez`, `/readyz`, `/health` | none | Connection diagnostics |
| Capabilities | — | `/api/v1/product/capabilities` (+ блок `contract`) | JWT | Управляет UI-действиями |

## Пары матрицы

| Пара | Hub | Extension | Host | Evidence |
|------|-----|-----------|------|----------|
| current ↔ current | `0.2.0-pilot` | `0.5.4` | `1.151.0` | `contract_unit` |
| current Hub ↔ previous IDE | `0.2.0-pilot` | `0.5.3` | `>=1.90.0` | `matrix_policy` |
| new IDE ↔ oldest Hub | `0.2.0` | `0.5.4` | `1.151.0` | `matrix_policy` |

## Expand / contract

1. Аддитивные поля `/api/v1`: OK без bump `apiMajor`.
2. Удаление/переименование: deprecation ≥1 pilot/rc; CHANGELOG; затем удаление.
3. Breaking major: новый `/api/v{N}`; отказ silent старым клиентам.
4. Новый билд IDE **не** требует однодневного релиза Platform (и наоборот), пока держится `/api/v1`.

## Incompatibility UX

| Condition | User-facing action |
|-----------|--------------------|
| DNS/TLS/VPN / `livez` unreachable | Проверить `aihub.apiUrl`, сеть, процесс API |
| `readyz` not ready | Дождаться DB/migrations (migration pending) |
| HTTP 401 | Login / refresh / revoke |
| HTTP 403 | Role / grants |
| HTTP 429 | Backoff (квота провайдера или Hub) |
| HTTP 5xx | Retry / ops |
| capabilities вне диапазона | Обновить Platform или закрепить старое расширение |
| feature `config_required` / `unsupported` / `disabled` | **Не** показывать как available action |
| host `engines.vscode` слишком старый | Обновить AI-HUB IDE / Code-OSS host |

Реализовано в `extensions/ai-hub/src/connection.ts`, `apiMatrixPure.ts`, `capabilitiesGatePure.ts`.

## E2E

Отчёт: [releases/E2E_HUB_IDE_21.md](releases/E2E_HUB_IDE_21.md). Метки: `mocked` vs `live`. Production credentials запрещены.
