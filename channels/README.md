# Update channels

| Channel | Guarantees | Signing |
|---------|------------|---------|
| `stable` | Claimed platforms only; no silent channel promotion; anti-downgrade; API matrix checked | **Required** (Ed25519 manifest signature) |
| `preview` | May include unproven packaging; still integrity-checked when signed; may be marked `unsigned-preview` | Preferred; unsigned allowed only with explicit `unsigned: true` |
| `nightly` | Best-effort; no SLA; may break | Optional |

## Rules

1. A client on `preview` or `nightly` **must not** install a `stable` package unless the user explicitly switches channel (no silent promote).
2. Downgrade / replay of an older `version` or reused `releaseId` is rejected unless `adminOverride: true` is set by enterprise policy.
3. Package SHA-256 in the manifest must match the downloaded artifact before install.
4. Extension gallery updates remain Open VSX / allowlist — see `docs/extensions.md`.

## Keys

- Public verification key: `channels/update-public-key.pem` (committed).
- Private signing key: GitHub Actions secret `UPDATE_SIGNING_KEY_PEM` (never committed).
- Without the private key, release workflow may only emit **`unsigned-preview`** artifacts and must set `"unsigned": true`.
