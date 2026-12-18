# BUILD_STATUS

- when: 2026-12-18T14:42:00Z
- platform: windows x64
- host_node: **v22.14.0** (upstream `.nvmrc` requires **22.20.0**; `@vscode/proxy-agent` wants `>=22.15.0`)
- upstream_sha: `994fd12f8d3a5aa16f17d42c041e5809167e845a` (tag `1.107.1`)
- product_overlay: applied (`nameShort`: AI-HUB IDE) — sha256 recorded in `last-apply.json`
- extension_bundle: copied to `.cache/vscode/extensions/ai-hub` after `npm test` (20 pass)
- success: **false** (full `npm ci` / Electron native compile)

## What worked

1. Depth-1 clone of `microsoft/vscode@1.107.1` into `.cache/vscode`
2. `product/product.json` overlay (no Marketplace URL)
3. AI-HUB extension compile + unit tests
4. Extension bundled into upstream `extensions/ai-hub`

## What blocked the branded Electron binary

1. **Node version mismatch** — install Node **22.20.0** (nvm/fnm) before retrying
2. **`npm ci` native addons** failed (`@vscode/windows-process-tree` / `node-addon-api` during node-gyp); EBUSY locks on cleanup after failed install
3. Therefore **`npm run compile` was not completed** — **no claim** that the IDE window launched

## Retry (owner)

```powershell
# 1. Switch to Node 22.20.0
# 2. Remove partial modules
Remove-Item -Recurse -Force D:\Project\AI-HUB-COMPONENTS\AI-HUB-IDE\.cache\vscode\node_modules -ErrorAction SilentlyContinue
cd D:\Project\AI-HUB-COMPONENTS\AI-HUB-IDE\.cache\vscode
npm ci
npm run compile
.\scripts\code.bat
```


Then complete `docs/smoke-test.md` → `build-metadata/SMOKE_RESULT.md`.
