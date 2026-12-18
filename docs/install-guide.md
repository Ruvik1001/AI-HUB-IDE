# User install guide — AI-HUB IDE

**Important:** A Code-OSS **overlay package** (product.json + extension bundle used in CI) is **not** a desktop IDE installer. Do not treat overlay ZIPs as a finished product install.

## Supported desktop installers

| Platform | Status |
|----------|--------|
| Windows x64 (Inno Setup `.exe`) | **Pipeline ready** — claim only after clean VM smoke; otherwise **unsupported for end users** |
| Linux x64 (`.tar.gz` / `.deb` / `.rpm`) | Same |
| macOS / ARM | **Unsupported** until notarization + smoke evidence |

Check live claims in [`build/platforms.json`](../build/platforms.json) → `desktop_installers.claimed` (must be non-empty before marketing).

## When an unsigned preview build exists

1. Download from the GitHub Release / Actions artifact labeled **`unsigned-preview`**.
2. Expect OS warnings (SmartScreen / similar). Do **not** disable OS security globally.
3. Prefer a disposable VM for evaluation.
4. Configure Hub URL in the AI-HUB extension settings after first launch (`aihub.apiUrl`).
5. Auth tokens stay in editor SecretStorage — never paste tokens into settings JSON committed to git.
6. Extensions: Open VSX / bundled allowlist only — not Visual Studio Marketplace.

## Windows x64 (when installer artifact exists)

1. Run the setup `.exe` (per-user install preferred; avoid unnecessary elevation).
2. Launch **AI-HUB IDE** from the Start Menu.
3. Open the AI-HUB view → set Platform URL → sign in.
4. Uninstall via Windows Apps & features; user data under `%USERPROFILE%\.aihub-ide` may remain (backup before wiping).

## Linux x64 (when package exists)

1. Prefer `.deb`/`.rpm` matching your distro, or extract `.tar.gz` to a user-writable prefix.
2. Do not run install scripts as root unless the package format requires it.
3. Desktop entry / MIME / `aihub-ide://` handlers depend on the package type — verify after install.
4. Data directory: `~/.aihub-ide`.

## Updates

- Channel manifests: see `docs/release.md`. Stable requires signed manifests.
- Downgrades are refused unless enterprise `adminOverride`.
- Overlay-only updates are for developers/CI — not end-user update UX.

## Privacy / telemetry

Product overlay sets `enableTelemetry: false`. This distribution is not affiliated with Microsoft and does not use Marketplace.
