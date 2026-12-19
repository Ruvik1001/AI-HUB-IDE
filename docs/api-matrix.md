# IDE ↔ Platform API matrix

AI-HUB IDE (and the bundled extension) update **independently** of the AI-HUB Platform server. Compatibility is negotiated at runtime.

**SoT:** [contracts/HUB_IDE_CONTRACT.json](contracts/HUB_IDE_CONTRACT.json) (identical copy in AI-HUB Platform). Matrix rows below must match **tested** pins.

## Contract

| Client | Version | Min API surface | Auth | Notes |
|--------|---------|-----------------|------|-------|
| Extension | `0.6.0` (prev best-effort `0.5.4`) | `/api/v1` | JWT in SecretStorage; refresh + logout revoke | Provider secrets server-side only |
| IDE product | `0.2.1-preview` (`IDE_VERSION`) | `/api/v1` via extension | — | Independent of Backend; not equal to Code-OSS pin |
| Host (recommended) | Code-OSS `1.151.0` | `engines.vscode ^1.90.0` | — | Node 24.22.3 / Electron 43.8.13; pin ≠ IDE version |
| Hub product | `0.2.0`–`0.3.99` | `/api/v1` | — | Current RC `0.3.0-pilot` |
| Local Runtime | `0.1.0` | loopback runtime API `1.0.0` | device token | Independent of IDE product version |
| Live probes | — | `/livez`, `/readyz`, `/health` | none | Connection diagnostics |
| Capabilities | — | `/api/v1/product/capabilities` (+ `contract` block) | JWT | Gates UI actions |

## Matrix pairs

| Pair | Hub | Extension | Host | Evidence label |
|------|-----|-----------|------|----------------|
| current ↔ current | `0.3.0-pilot` | `0.6.0` | `1.151.0` | `contract_unit` |
| current Hub ↔ previous IDE | `0.3.0-pilot` | `0.5.4` | `>=1.90.0` | `matrix_policy` |
| new IDE ↔ oldest Hub | `0.2.0` | `0.6.0` | `1.151.0` | `matrix_policy` |

## Expand / contract

1. Additive `/api/v1` fields: OK without `apiMajor` bump.
2. Remove/rename: deprecation window ≥1 pilot/rc; CHANGELOG; then remove.
3. Breaking major: new `/api/v{N}`; refuse silent old clients.
4. Shipping a new IDE build does **not** require a same-day Platform release (and vice versa) while `/api/v1` holds.

## Incompatibility UX

| Condition | User-facing action |
|-----------|--------------------|
| DNS/TLS/VPN / `livez` unreachable | Check `aihub.apiUrl`, network, API process |
| `readyz` not ready | Wait for DB/migrations (migration pending) |
| HTTP 401 | Login / refresh / revoke |
| HTTP 403 | Role / grants |
| HTTP 429 | Backoff (provider or Hub quota) |
| HTTP 5xx | Retry / ops |
| capabilities version outside range | Upgrade Platform or pin older extension |
| feature `config_required` / `unsupported` / `disabled` | **Not** rendered as available action |
| host `engines.vscode` too old | Upgrade AI-HUB IDE / Code-OSS host |

Implemented in `extensions/ai-hub/src/connection.ts`, `apiMatrixPure.ts`, `capabilitiesGatePure.ts`.

## E2E

Reproducible report: [releases/E2E_HUB_IDE_21.md](releases/E2E_HUB_IDE_21.md). Labels: `mocked` vs `live`. Production credentials forbidden.
