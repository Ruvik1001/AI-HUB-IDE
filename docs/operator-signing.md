# Release operator workflow — signing & promote

## Self-signed keys (until a CA Authenticode cert exists)

Self-signed Ed25519 / Authenticode / GPG can sign artifacts. Windows SmartScreen still warns until a trusted CA cert is installed. Label releases `self-signed`. Do **not** claim Stable without claimed installers and clean VM smoke.

Generate offline (never commit private material, never paste it into chat):

```bash
# Ed25519 update manifest
openssl genpkey -algorithm Ed25519 -out channels/.update-private-key.pem.local
openssl pkey -in channels/.update-private-key.pem.local -pubout -out channels/update-public-key.pem

# Windows Authenticode (self-signed PFX)
openssl req -x509 -newkey rsa:3072 -keyout authenticode.key.pem.local -out authenticode.crt.pem.local -days 825 -nodes -subj "/CN=AI-HUB IDE Self-Signed"
openssl pkcs12 -export -inkey authenticode.key.pem.local -in authenticode.crt.pem.local -out authenticode.pfx.local

# Linux GPG
gpg --batch --passphrase '' --quick-gen-key "AI-HUB IDE Self-Signed" ed25519 sign 2y
```

Store in GitHub Environments as `UPDATE_SIGNING_KEY_PEM`, `WINDOWS_CERT_PFX`, `WINDOWS_CERT_PASSWORD`, `LINUX_GPG_PRIVATE_KEY`. Stable still requires signing + claimed installers + smoke.

## Preview / nightly (unsigned allowed)

1. `workflow_dispatch` → Release → channel `preview` or `nightly`
2. Overlay smoke + assemble `release.json` (`unsigned: true` if no key)
3. Publish as GitHub prerelease; do **not** run `promote-stable.mjs`

## Stable (signed only)

1. Ensure `UPDATE_SIGNING_KEY_PEM` is set in Actions (or sign offline with air-gapped key)
2. Desktop installers: `desktop_installers.claimed` non-empty + clean VM smoke evidence attached
3. Dispatch Release with channel `stable` — workflow **exits** if key missing or signature verify fails
4. `node scripts/verify-update-manifest.mjs --file dist-artifacts/release/release.json`
5. `node scripts/promote-stable.mjs dist-artifacts/release/release.json` (appends to `channels/stable.json`)
6. Tag `ide-vX.Y.Z+oss.<UPSTREAM_TAG>`

## Offline / air-gapped sign

```bash
# Never commit the private key
export UPDATE_SIGNING_KEY_PEM="$(cat /secure/aihub-ide-update.pem)"
node scripts/sign-release-file.mjs dist-artifacts/release/release.json
node scripts/verify-update-manifest.mjs --file dist-artifacts/release/release.json
```

## Key compromise

1. Stop signing with compromised key
2. Rotate per `docs/update-trust.md`
3. Force clients to new keyId via emergency build
4. Re-sign or withdraw affected channel entries

## Rollback a bad stable

1. Do **not** delete history blindly — append superseding higher version or use enterprise `adminOverride` to pin previous `releaseId`
2. Clients with last-known-good can `rollbackToPrevious` locally after failed apply
