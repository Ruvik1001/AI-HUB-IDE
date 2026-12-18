# IDE release test report — {{VERSION}} / {{CHANNEL}}

| Field | Value |
|-------|--------|
| Date (UTC) | |
| Upstream tag/SHA | |
| Downstream commit | |
| Extension version | |
| Artifact kind | electron-installer / overlay-package |
| Unsigned | yes / no |

## Artifacts

| Platform | File | sha256 | Signed (OS) | Claimed? |
|----------|------|--------|-------------|---------|
| windows-x64 | | | | |
| linux-x64 | | | | |

## Clean VM smoke

Use `scripts/smoke-installer-checklist.md`. Attach `build-metadata/SMOKE_RESULT-*.md`.

| Platform | Install | Launch | Hub URL | Auth | Ext | Files | Terminal | Update | Downgrade refuse | Uninstall | Overall |
|----------|---------|--------|---------|------|-----|-------|----------|--------|------------------|-----------|---------|
| windows-x64 | | | | | | | | | | | NOT RUN / PASS / FAIL |
| linux-x64 | | | | | | | | | | | NOT RUN / PASS / FAIL |

## Gates

| Gate | Result |
|------|--------|
| Gallery / Marketplace absent | |
| Patch surface | |
| Extension tests | |
| SBOM + notices | |
| Manifest signature (channel) | |
| Authenticode / GPG / notarization | PASS / UNSIGNED_PREVIEW / N/A |

Skipped required smoke ⇒ **do not** add to `desktop_installers.claimed`.
