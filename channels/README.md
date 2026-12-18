# Update channels

| Channel | Guarantees | Signing |
|---------|------------|---------|
| `stable` | Claimed platforms only; no silent channel promotion; anti-downgrade; Hub API matrix; clean smoke | **Required** (Ed25519 + keyId) |
| `preview` | May include unproven packaging; integrity when signed; may be `unsigned-preview` | Preferred; unsigned only with `unsigned: true` |
| `nightly` | Best-effort; no SLA | Optional |

Authoritative trust model: [`docs/update-trust.md`](../docs/update-trust.md).

## Rules

1. No silent promotion across channels.
2. Downgrade / `releaseId` replay rejected unless enterprise `adminOverride`.
3. SHA-256 of artifact must match before extract/install.
4. Expiry (`expiresAt`) enforced.
5. Safe extract + atomic swap + rollback to last known good.
6. Extension gallery remains Open VSX — see `docs/extensions.md`.

## Keys

- Public: `channels/update-public-key.pem` (keyId `aihub-ide-update-1`)
- Private: Actions secret `UPDATE_SIGNING_KEY_PEM` (never committed; `*.pem.local` gitignored)
