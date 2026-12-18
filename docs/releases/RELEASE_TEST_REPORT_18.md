# IDE release test report — Prompt 18 / preview

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Upstream tag/SHA | `1.151.0` / `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` |
| Downstream commit | local dirty (uncommitted Prompt 17–18) |
| Extension version | `0.5.3` |
| Artifact kind | electron-installer **attempted**; overlay-package CI path remains |
| Unsigned | yes (no Authenticode / GPG secrets) |

## Artifacts

| Platform | File | sha256 | Signed (OS) | Claimed? |
|----------|------|--------|-------------|---------|
| windows-x64 installer | — | — | — | **no** (build FAIL locally) |
| linux-x64 installer | — | — | — | **no** (NOT RUN) |

## Clean VM smoke

| Platform | Overall |
|----------|---------|
| windows-x64 | **NOT RUN** |
| linux-x64 | **NOT RUN** |

## Gates

| Gate | Result |
|------|--------|
| Gallery / Marketplace absent | PASS (product overlay) |
| Patch surface | PASS (0 patches) |
| Extension tests | PASS (prior Prompt 17) |
| SBOM + notices | PASS (extension SBOM path) |
| Manifest signature (channel) | UNSIGNED_PREVIEW (no key in this env) |
| Authenticode / GPG / notarization | **UNSIGNED_PREVIEW** / N/A |
| Local `pnpm install` for Electron | **FAIL** (MSB8040 Spectre libs / `@vscode/deviceid`) |
| `electron-installer` GH workflow | **NOT RUN** (dispatch required on remote) |

**Conclusion:** Supported **desktop installer** matrix is explicitly **empty**. Pipeline + docs ready; do not advertise installable IDE builds.
