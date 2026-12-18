# Platform support

## Desktop IDE installers (user-facing)

Only entries in [`build/platforms.json`](../build/platforms.json) → **`desktop_installers.claimed`** may be advertised as installable AI-HUB IDE.

| Platform | Status |
|----------|--------|
| Windows x64 | Pipeline ready (`electron-installer` workflow) — **not claimed** until clean VM smoke |
| Linux x64 | Pipeline ready — **not claimed** until clean VM smoke |
| macOS x64/arm64 | **Unsupported** |
| Windows/Linux arm64 | **Unsupported** |

Pinned toolchain: [`UPSTREAM`](../UPSTREAM) — Node **24.22.3**, Electron target **43.8.13**, Code - OSS **1.151.0**. Builds must use that pin — never floating `main`.

See [`desktop-distribution.md`](desktop-distribution.md) and [`install-guide.md`](install-guide.md).

## Overlay packages (CI / developers)

`overlay_packages.ci_verified` covers fetch + product overlay + extension bundle. **This is not a desktop IDE install.** Do not ship overlay ZIPs as the product installer.

## Expanding claims

1. Produce installer via `scripts/build-electron-installer.*` / `electron-installer` workflow.
2. Complete `scripts/smoke-installer-checklist.md` on a **clean VM** (install → launch → Hub URL → auth → extension → files → terminal → update → downgrade refuse → uninstall).
3. Add platform to `desktop_installers.claimed` and update this doc + install guide in the **same** PR.
4. Stable channel additionally requires OS code signing (or explicit policy ban) + signed update manifest.
