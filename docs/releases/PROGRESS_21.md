# PROGRESS — Prompt 21 (Hub ↔ IDE compatibility / E2E)

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Prompt | user PROMPT 21 |
| Repo | **AI-HUB-IDE** (paired with AI-HUB) |
| Status | **DONE_WITH_LIMITATIONS** |
| Unit tests (`npm test`) | **39 passed** |
| Contract check | **OK** |
| Live Electron + Hub Compose E2E | **NOT RUN** |
| Push | not performed |

## Scope

Keep IDE pins and diagnostics honest against Platform SoT; capability-gated actions; SecretStorage auth with refresh/revoke; E2E report honesty.

## Implemented

- `docs/contracts/HUB_IDE_CONTRACT.json` (identical to Hub)
- `scripts/check-hub-ide-contract.mjs`
- `apiMatrixPure` — 401/403/429/5xx + expand-range `0.3.x`
- `connection.ts` — authenticated capabilities + HTTP diagnostics
- `capabilitiesGatePure` + setup wizard gate log
- `logoutAndRevoke` → `/api/v1/auth/logout` then SecretStorage wipe
- Synced `api-matrix(.ru)` + `E2E_HUB_IDE_21(.ru)`

## Tests

| Command | Result |
|---------|--------|
| `node scripts/check-hub-ide-contract.mjs` | **OK** |
| `npm test` (extensions/ai-hub) | **39 passed** |
| Scenarios 2–8 live | **NOT RUN** |

## Acceptance residual

Contract + unit PASS. Full nine-scenario live E2E still open (desktop installers empty; no production credentials).
