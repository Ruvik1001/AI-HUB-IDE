# Extensions supply chain

## Gallery

AI-HUB IDE uses **Open VSX** only.

| Key | URL |
|-----|-----|
| `serviceUrl` | `https://open-vsx.org/vscode/gallery` |
| `itemUrl` | `https://open-vsx.org/vscode/item` |
| `resourceUrlTemplate` | `https://open-vsx.org/vscode/unpkg/{publisher}/{name}/{version}/{path}` |
| `extensionUrlTemplate` | `https://open-vsx.org/vscode/gallery/{publisher}/{name}/latest` |
| `controlUrl` | `https://raw.githubusercontent.com/EclipseFdn/publish-extensions/refs/heads/master/extension-control/extensions.json` |

Configured in [`product/product.json`](../product/product.json). Source: [Open VSX wiki](https://github.com/eclipse-openvsx/openvsx/wiki/Using-Open-VSX-in-VS-Code).

**Forbidden:** Visual Studio Marketplace endpoints/credentials/metadata (Microsoft FAQ: alternative Code - OSS products must not access Marketplace). See [`docs/policy/oss-vs-marketplace.md`](policy/oss-vs-marketplace.md).

### Optional private registry

Orgs may point the same `extensionsGallery` keys at a self-hosted [Open VSX server](https://github.com/eclipse/openvsx). Record the exact base URL in a private overlay; do not fall back to Marketplace.

## Allowlist / preinstall

Canonical list: [`extensions/allowlist.json`](../extensions/allowlist.json).

| Extension | Bundled? | Why |
|-----------|----------|-----|
| `ai-hub.ai-hub` | **Yes** (required) | First-party Hub connection |
| Everything else | **No** | Not shipped just because it ships with stock VS Code |

Compatibility tests: `npm test` in `extensions/ai-hub` + overlay CI gallery checks.

## Built-in vs gallery duplicate

- Built-in copy is placed under Code-OSS `extensions/ai-hub` at build time (`scripts/bundle-extension.*`).
- If the user later installs `ai-hub.ai-hub` from Open VSX, the extension detects duplicate IDs at activation and warns; prefer a single install (disable/remove the older path).
- Gallery auto-update for the **bundled** copy is off by policy (`bundledAutoUpdateFromGallery: false`). Users control `extensions.autoUpdate` for gallery-installed extensions.

## Publishing AI-HUB extension to Open VSX

Workflow: [`docs/publishing-openvsx.md`](publishing-openvsx.md).  
**Status:** package + checklist ready; **live publish requires publisher namespace + token** (not asserted until done).

## Updates

1. Bump `extensions/ai-hub` version + CHANGELOG.
2. Re-run license/security checklist.
3. Rebuild IDE (bundle script) **and/or** publish VSIX to Open VSX.
4. Refresh [`licenses/inventory.json`](../licenses/inventory.json) + SBOM artifact.
