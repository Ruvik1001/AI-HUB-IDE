# Update trust model (IDE)

TLS protects transport only. **Ed25519 manifest signatures + SHA-256 digests** authorize install.

## Channels

| Channel | Promotion | Signing | Platforms |
|---------|-----------|---------|-----------|
| `nightly` | Automatic CI optional | Optional; `unsigned: true` allowed | Any experimental |
| `preview` | Manual / CI | Preferred signed; unsigned allowed with flag | Overlay or installer preview |
| `stable` | Operator promote only (`scripts/promote-stable.mjs`) | **Required** — unsigned **refused** | Claimed platforms + clean smoke + Hub API matrix |

No silent promotion between channels. Client channel must match release channel.

## Trust anchors

| Item | Location |
|------|----------|
| Public key | `channels/update-public-key.pem` (embedded / shipped with client) |
| Key ID | `aihub-ide-update-1` (`DEFAULT_KEY_ID`) |
| Private key | CI secret `UPDATE_SIGNING_KEY_PEM` or KMS — **never** git (`*.pem.local` gitignored) |

### Rotation

1. Generate new Ed25519 keypair; add new public key as `channels/update-public-key-2.pem` and trust both IDs temporarily.
2. Ship client accepting `trustedKeyIds: ["aihub-ide-update-1","aihub-ide-update-2"]`.
3. Sign new releases with key 2 only.
4. After soak, remove key 1 from client trust list; archive old private key in KMS destroy schedule.

Recovery if private key lost: publish emergency client build with new trust anchor via out-of-band channel; revoke old keyId in docs + enterprise policy.

## Client verification order

1. Channel match + enterprise pin
2. Stable ⇒ reject `unsigned`
3. Signature (keyId allowlist) unless explicit unsigned preview
4. Expiry (`expiresAt`)
5. Version monotonicity (no downgrade/same version without `adminOverride`)
6. `releaseId` anti-replay
7. Artifact SHA-256
8. Hub API compat (`hubApiCompat.min/max`)
9. Safe extract (no traversal/symlink/bomb)
10. Atomic swap; on failure → rollback to `previous/`

## Rollback / cancel

- **Cancel during download/staging:** `abortStaging` — current install untouched
- **Failed swap / corrupt current:** `rollbackToPrevious` restores last known good
- **Admin recovery:** `adminOverride: true` for intentional downgrade/pin (enterprise policy only)

## Release metadata (schemaVersion 2)

`version`, `channel`, `platform`, `architecture`, `upstreamTag`/`upstreamSha`, `downstreamCommit`, `extensionVersion`, `hubApiCompat`, `electron`, `node`, `artifactSha256`, `sbomDigest`, `provenance`, `keyId`, `expiresAt`, `signature`.

## Operator workflow

See [`operator-signing.md`](operator-signing.md).
