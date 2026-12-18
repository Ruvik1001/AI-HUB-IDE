# E2E Hub ↔ IDE — Prompt 21 (копия IDE)

Канонический отчёт также в Platform: `AI-HUB/docs/releases/E2E_HUB_IDE_21.md`.

| Поле | Значение |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| IDE HEAD | `b2494fc` (+ локальный Prompt 21) |
| Hub HEAD | `e2229db` (+ локальный Prompt 21) |
| Extension | `0.5.4` |
| Host | `1.151.0` |
| SoT | `docs/contracts/HUB_IDE_CONTRACT.json` |

## Вердикты сценариев

| # | Result |
|---|--------|
| 1 Clean install / wizard | **PARTIAL** |
| 2 Chat + provider | **NOT RUN** live |
| 3 Project / agent plan | **NOT RUN** |
| 4 Approval / diff | **NOT RUN** |
| 5 MCP grant/revoke | **NOT RUN** IDE E2E |
| 6 Durable reconnect | **NOT RUN** live |
| 7 Artifacts | **NOT RUN** |
| 8 Error paths | diagnostics unit **PASS**; live **NOT RUN** |
| 9 Independent updates | policy **PASS**; live **NOT RUN** |

Метки: `mocked` ≠ `live`. Production credentials не использовались.
