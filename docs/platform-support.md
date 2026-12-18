# Platform support

## Policy

Only platforms listed as **claimed** in [`build/platforms.json`](../build/platforms.json) may be advertised. Claims require a green clean-CI overlay smoke on that OS/arch. Full Electron installers are a **separate** claim and are currently **not** advertised.

## Claimed (minimal verified set)

| Platform | Artifact | CI | Electron installer | Signing |
|----------|----------|----|--------------------|---------|
| `linux-x64` | overlay-package | `ubuntu-latest` smoke | **No** | unsigned-preview until credentials |
| `windows-x64` | overlay-package | `windows-latest` smoke | **No** | unsigned-preview until credentials |

## Not claimed (do not advertise)

- macOS (`darwin-x64`, `darwin-arm64`) — no clean CI/smoke; notarization credentials absent
- `linux-arm64`, `windows-arm64`
- Any signed/notarized Electron `.exe` / `.dmg` / `.AppImage` as **stable**

## Expanding the matrix

1. Add runner + smoke to CI.
2. Pass install/upgrade tests on a clean VM (see `docs/release.md`).
3. Update `build/platforms.json` `claimed[]` and this doc in the **same** PR.
4. Only then mention the platform in README/marketing.

## Toolchain

Pinned in [`UPSTREAM`](../UPSTREAM): Node **22.20.0**, Electron **39.2.3**, Code - OSS **1.107.1** (`994fd12f…`). Builds must use that pin — never floating `main`.
