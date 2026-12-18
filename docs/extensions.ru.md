# Extensions supply chain

## Gallery

AI-HUB IDE использует **только Open VSX**.

| Key | URL |
|-----|-----|
| `serviceUrl` | `https://open-vsx.org/vscode/gallery` |
| `itemUrl` | `https://open-vsx.org/vscode/item` |
| `resourceUrlTemplate` | `https://open-vsx.org/vscode/unpkg/{publisher}/{name}/{version}/{path}` |
| `extensionUrlTemplate` | `https://open-vsx.org/vscode/gallery/{publisher}/{name}/latest` |
| `controlUrl` | `https://raw.githubusercontent.com/EclipseFdn/publish-extensions/refs/heads/master/extension-control/extensions.json` |

Настроено в [`product/product.json`](../product/product.json). Источник: [Open VSX wiki](https://github.com/eclipse-openvsx/openvsx/wiki/Using-Open-VSX-in-VS-Code).

**Forbidden:** endpoints/credentials/metadata Visual Studio Marketplace (FAQ Microsoft: альтернативные продукты Code - OSS не должны обращаться к Marketplace). См. [`docs/policy/oss-vs-marketplace.md`](policy/oss-vs-marketplace.md).

### Опциональный private registry

Организации могут направить те же ключи `extensionsGallery` на self-hosted [Open VSX server](https://github.com/eclipse/openvsx). Зафиксируйте точный base URL в private overlay; не откатывайтесь на Marketplace.

## Allowlist / preinstall

Канонический список: [`extensions/allowlist.json`](../extensions/allowlist.json).

| Extension | Bundled? | Why |
|-----------|----------|-----|
| `ai-hub.ai-hub` | **Yes** (required) | First-party подключение к Hub |
| Everything else | **No** | Не поставляем только потому, что это есть в stock VS Code |

Тесты совместимости: `npm test` в `extensions/ai-hub` + overlay CI gallery checks.

## Built-in vs gallery duplicate

- Built-in копия размещается в Code-OSS `extensions/ai-hub` на этапе сборки (`scripts/bundle-extension.*`).
- Если пользователь позже установит `ai-hub.ai-hub` из Open VSX, расширение при activation обнаружит duplicate IDs и предупредит; предпочтительна одна установка (отключить/удалить более старый путь).
- Gallery auto-update для **bundled** копии выключен политикой (`bundledAutoUpdateFromGallery: false`). Пользователи управляют `extensions.autoUpdate` для расширений, установленных из галереи.

## Публикация расширения AI-HUB в Open VSX

Процесс: [`docs/publishing-openvsx.md`](publishing-openvsx.md).  
**Status:** package + checklist готовы; **live publish требует publisher namespace + token** (не утверждаем, пока не сделано).

## Updates

1. Поднять версию `extensions/ai-hub` + CHANGELOG.
2. Повторно пройти license/security checklist.
3. Пересобрать IDE (bundle script) **и/или** опубликовать VSIX в Open VSX.
4. Обновить [`licenses/inventory.json`](../licenses/inventory.json) + артефакт SBOM.
