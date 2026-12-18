# PROGRESS — Prompt 20 (IDE channels, signing, updates, rollback)

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Prompt | user PROMPT 20 |
| Repo | **AI-HUB-IDE** |
| Status | **DONE_WITH_LIMITATIONS** |
| Unit tests (`npm run test:update`) | **21 passed** |
| Live updater against published stable | **NOT RUN** (stable releases empty; no signing secret in this env) |
| OS Authenticode/notarization | **UNVERIFIED** / unsigned-preview path |
| Push | not performed |

## Scope

Safe update exploitation: channel rules, Ed25519 trust, anti-replay/expiry/downgrade, safe extract, atomic swap + rollback, operator/key docs — without claiming production stable publishes.

## Implemented

- `scripts/lib/update-manifest.mjs` schema v2 — keyId, expiresAt, hubApiCompat, electron/node, sbom, provenance; `assertStablePublishable`
- `scripts/lib/safe-extract.mjs` — traversal / symlink / bomb checks
- `scripts/lib/atomic-update.mjs` — staging, commit swap, abort, rollback to last known good
- `scripts/promote-stable.mjs` — refuses unsigned
- Release workflow: stable cannot remain unsigned; post-sign verify
- Docs: `update-trust.md`, `operator-signing.md` (+ ru); channels README

## Tests covered (unit)

Tampered sig, wrong key, untrusted keyId, channel confusion, downgrade, replay, expiry, artifact digest, unsigned stable refuse, Hub API incompat, enterprise pin, path traversal/symlink/bomb, atomic rollback, abort staging.

## Acceptance residual

Stable **cannot** publish unsigned (assemble + workflow + promote gates). Client library rejects corrupt/replayed/expired releases and restores previous install in unit simulation. Live channel publish + end-user Electron updater loop remains **NOT RUN** until secrets + claimed installers exist.
