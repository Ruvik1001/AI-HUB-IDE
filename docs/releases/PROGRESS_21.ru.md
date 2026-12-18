# PROGRESS — Prompt 21 (совместимость Hub ↔ IDE / E2E)

| Поле | Значение |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Prompt | user PROMPT 21 |
| Repo | **AI-HUB-IDE** (в паре с AI-HUB) |
| Status | **DONE_WITH_LIMITATIONS** |
| Unit tests (`npm test`) | **39 passed** |
| Contract check | **OK** |
| Live Electron + Hub Compose E2E | **NOT RUN** |
| Push | не выполнялся |

## Scope

Честные пины IDE vs Platform SoT; capability-gated actions; SecretStorage + refresh/revoke; честный E2E-отчёт.

## Сделано

- SoT JSON; check script; diagnostics; capability gate; logout revoke; api-matrix + E2E

## Tests

| Command | Result |
|---------|--------|
| check-hub-ide-contract | **OK** |
| `npm test` | **39 passed** |
| Live 2–8 | **NOT RUN** |

## Остаток

Contract + unit PASS. Полный live E2E девяти сценариев открыт.
