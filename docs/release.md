# Release, signing, updates

## Channels

See [`channels/README.md`](../channels/README.md) and [`update-trust.md`](update-trust.md).

| Channel | When to use |
|---------|-------------|
| `stable` | Signed manifests only; claimed platforms; smoke green; `promote-stable.mjs` |
| `preview` | Default CI artifacts; may be `unsigned: true` without signing secrets |
| `nightly` | Optional scheduled builds; no SLA |

## Artifact metadata (every build)

Produced by `scripts/write-artifact-metadata.mjs` under `dist-artifacts/<platform>/`:

- `upstreamSha` / `upstreamTag`
- `downstreamCommit`
- `extensionVersion`
- `buildEnvironment` (Node, runner, CI run id)
- `dependencyLockRef` (extension lock sha256)
- per-file `sha256` digests
- SBOM / ThirdPartyNotices references

## Signing & provenance

1. **Manifest signature** — Ed25519 over canonical release JSON (`scripts/lib/update-manifest.mjs`). Public key: `channels/update-public-key.pem`. Private key: Actions secret `UPDATE_SIGNING_KEY_PEM`.
2. **Stable** requires a valid signature and `unsigned: false`.
3. Without credentials, workflows emit **`unsigned-preview` only** and must not publish to `channels/stable.json`.
4. **SBOM** — `build-metadata/extension-sbom.cdx.json` (+ release workflow upload).
5. **Provenance** — GitHub Actions `actions/attest-build-provenance` on release when permissions allow; otherwise document `GITHUB_RUN_ID` in metadata as the audit trail.
6. **OS code signing** — Windows Authenticode (`WINDOWS_CERT_PFX`), Linux GPG (`LINUX_GPG_PRIVATE_KEY`), macOS Developer ID + notary (future). Scripts: `sign-windows-authenticode.ps1`, `sign-linux-artifact.sh`. Without secrets → **`unsigned-preview` only**. Desktop installers stay **unclaimed** until clean VM smoke (`desktop-distribution.md`).

### Unsigned preview limitations

- OS may warn on launch (SmartScreen / Gatekeeper) once Electron binaries exist.
- Not eligible for `stable` channel or enterprise default pin.
- Integrity still uses sha256 when a signed manifest is present on preview.

## Updater rules

Implemented in `scripts/lib/update-manifest.mjs` (CI-tested):

- Same-channel only (no silent promote preview → stable)
- Reject downgrade / releaseId replay unless `adminOverride`
- Verify signature + artifact sha256 before install

## Rollback / disable / enterprise pin

| Goal | How |
|------|-----|
| Disable updates | Set `update.mode` / channel policy to none; enterprise: block update URL |
| Pin version | Enterprise policy supplies allowed `version` + `releaseId` list |
| Rollback | Unsupported as automatic downgrade; use `adminOverride` + previous artifact, or reinstall prior overlay package |
| IDE vs server | Pin independently — see `docs/api-matrix.md` |

## Release checklist

1. `UPSTREAM` pin unchanged unless intentional sync (Prompt sync workflow).
2. Gallery guard + patch-surface + extension tests green.
3. Overlay smoke green on **all claimed** platforms.
4. Metadata + SBOM + notices attached to GitHub Release.
5. Sign manifest → append to `channels/<channel>.json`.
6. Tag `ide-vX.Y.Z+oss.<UPSTREAM_TAG>`.

## Upgrade test matrix (required before expanding **desktop installer** claims)

- Fresh install of **Electron installer** on clean VM (not overlay ZIP)
- Upgrade from previous stable (settings/extensions/workspaces preserved under `dataFolderName` `.aihub-ide`)
- Connect to self-hosted AI-HUB Server (`docs/api-matrix.md`)
- Incompatible API → actionable message
- Tampered signature rejected
- Wrong channel cannot promote to stable
- Downgrade refusal + uninstall + data preservation
- Extension update origin = Open VSX / bundled allowlist only

Checklist: `scripts/smoke-installer-checklist.md`. Report: `docs/releases/RELEASE_TEST_REPORT_TEMPLATE.md`.
