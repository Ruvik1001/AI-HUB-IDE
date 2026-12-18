# Privacy & telemetry — AI-HUB IDE

## Product disclosure

AI-HUB IDE is built from **Code - OSS** (MIT). It is **not** Microsoft Visual Studio Code and does not use Visual Studio Marketplace.

Default product telemetry for the shell: **off** (`enableTelemetry: false` in `product.json`). Microsoft update / Marketplace URLs are empty or replaced with Open VSX.

## Extension (`ai-hub.ai-hub`)

| Data | Default | Control |
|------|---------|---------|
| Hub JWT access/refresh | Stored in **SecretStorage** only | Login / Logout commands |
| Provider API keys | **Never** in IDE — stay on AI-HUB server | Hub admin |
| Chat prompts / source code | Sent only to configured `aihub.apiUrl` when you chat | User action |
| Extension product telemetry | **Off** (`aihub.enableExtensionTelemetry` default `false`) | Settings |
| Connection diagnostics | Local Output channel; probes `/livez` `/readyz` only | Command |

### Opt-in / opt-out

- **Opt-in:** set `aihub.enableExtensionTelemetry` to `true` only if a future release documents an explicit sink (none today — setting is reserved and must not silently upload).
- **Opt-out:** leave telemetry false; use Logout to clear tokens; clear workspace trust / uninstall extension.

### Never logged by default

Prompts, source file bodies, secrets, tokens, SSH keys, `.env` contents — extension outbound sanitizers strip token-like fields from webview messages (see unit tests).

## Admin controls

| Setting / lever | Effect |
|-----------------|--------|
| `extensions.autoUpdate` | User/admin control of gallery extension updates |
| `extensions.autoCheckUpdates` | Check-only vs install |
| `product.json` `extensionsGallery` | Gallery source (Open VSX or private Open VSX) |
| Network policy | Block `marketplace.visualstudio.com` at egress |

Enterprise admins should pin gallery to a private Open VSX and disable Marketplace DNS.
