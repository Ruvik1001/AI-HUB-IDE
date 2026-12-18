# BUILD_STATUS

- when: 2026-12-18T14:42:00Z
- platform: windows x64
- host_node: **v22.14.0** (upstream `.nvmrc` требует **22.20.0**; `@vscode/proxy-agent` хочет `>=22.15.0`)
- upstream_sha: `994fd12f8d3a5aa16f17d42c041e5809167e845a` (тег `1.107.1`)
- product_overlay: применён (`nameShort`: AI-HUB IDE) — sha256 в `last-apply.json`
- extension_bundle: скопирован в `.cache/vscode/extensions/ai-hub` после `npm test` (20 pass)
- success: **false** (полный `npm ci` / Electron native compile)

## Что сработало

1. Depth-1 clone `microsoft/vscode@1.107.1` в `.cache/vscode`
2. Overlay `product/product.json` (без Marketplace URL)
3. Сборка и unit-тесты расширения AI-HUB
4. Extension bundled в upstream `extensions/ai-hub`

## Что блокировало брендированный Electron binary

1. **Несовпадение версии Node** — поставить Node **22.20.0** (nvm/fnm) перед повтором
2. **`npm ci` native addons** упали (`@vscode/windows-process-tree` / `node-addon-api` в node-gyp); EBUSY locks при cleanup после сбоя
3. Поэтому **`npm run compile` не завершён** — **нет утверждения**, что окно IDE запускалось

## Повтор (владелец)

```powershell
# 1. Переключиться на Node 22.20.0
# 2. Удалить частичные modules
Remove-Item -Recurse -Force D:\Project\AI-HUB-COMPONENTS\AI-HUB-IDE\.cache\vscode\node_modules -ErrorAction SilentlyContinue
cd D:\Project\AI-HUB-COMPONENTS\AI-HUB-IDE\.cache\vscode
npm ci
npm run compile
.\scripts\code.bat
```

Затем выполнить `docs/smoke-test.md` → `build-metadata/SMOKE_RESULT.md`.
