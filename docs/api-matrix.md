# IDE ↔ Platform API matrix

AI-HUB IDE (and the bundled extension) update **independently** of the AI-HUB Platform server. Compatibility is negotiated at runtime.

## Contract

| Client | Min API surface | Auth | Notes |
|--------|-----------------|------|-------|
| Extension `0.5.x` | `/api/v1` | JWT in SecretStorage | See platform `docs/operations/COMPATIBILITY_MATRIX.md` |
| Live probes | `/livez`, `/readyz`, `/health` | none | Connection diagnostics |
| Capabilities | `/api/v1/product/capabilities` | may require auth | Product version hint (~`0.2.0-pilot`) |

## Rules

1. Shipping a new IDE build does **not** require a same-day Platform release.
2. Shipping a new Platform build must not break `/api/v1` clients on the matrix without an expand/contract migration.
3. On incompatible or unreachable API, the extension shows an **actionable** message (Output “AI Hub” + error toast) — never a silent failure.
4. Enterprise may pin IDE channel/version separately from server image digests.

## Incompatibility UX

| Condition | User-facing action |
|-----------|--------------------|
| `livez` unreachable | Check `aihub.apiUrl`, VPN, server process |
| `readyz` not ready | Wait for DB/migrations; see Platform deploy docs |
| capabilities version far from pilot | Upgrade Platform or pin older extension |
| host `engines.vscode` too old | Upgrade AI-HUB IDE / Code-OSS host |

Implemented in `extensions/ai-hub/src/connection.ts` and `compat.ts`.
