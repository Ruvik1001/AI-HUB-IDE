# Licensing

## What we use

| Component | License | Notes |
|-----------|---------|-------|
| microsoft/vscode (Code - OSS) | MIT | Preserve `LICENSE.txt`, copyright notices, ThirdPartyNotices |
| AI-HUB IDE overlay (this repo) | MIT (see `LICENSE`) | Product configuration + scripts + extension |
| AI-HUB extension sources | Same as AI-HUB platform policy (MIT in upstream product) | Copied from `AI-HUB/apps/vscode-extension` |

## What we must not use

- Microsoft Visual Studio Code **product** license binaries
- Microsoft Visual Studio **Marketplace** as the gallery backend
- Microsoft trademarks/logos that imply affiliation
- Proprietary Copilot / closed product components as defaults

## Inventory & notices

- [`licenses/inventory.json`](../licenses/inventory.json)
- [`ThirdPartyNotices.txt`](../ThirdPartyNotices.txt) (append Electron/native notices from release build)
- Extension SBOM: `node scripts/generate-extension-sbom.mjs` → `build-metadata/extension-sbom.cdx.json`

## Open legal / product questions (UNVERIFIED)

1. **Trademark:** Whether “AI-HUB IDE” / icons conflict with third-party marks — needs counsel review before public marketing.
2. **Icons/assets:** Current branding uses simple SVG from the extension; professional icons need a license-clean asset pack.
3. **Open VSX ToS / publisher namespace:** Live publish requires accepting Eclipse Open VSX terms and owning publisher `ai-hub` — **not completed** until `OVSX_PAT` publish succeeds ([publishing-openvsx.md](publishing-openvsx.md)).
4. **Telemetry:** Product `enableTelemetry: false`; confirm no residual Microsoft CDN URLs remain in webview templates after full compile mixin.
5. **Electron / native deps licenses:** Must append aggregated notices from the exact build tree on first binary release.
6. **Jurisdiction / export:** Self-hosted distribution compliance not assessed.

## Notices checklist per release

- [ ] Upstream `LICENSE.txt` present in app resources
- [ ] ThirdPartyNotices generated from build
- [ ] No Marketplace URL in `product.json`
- [ ] No Microsoft product name in UI strings
