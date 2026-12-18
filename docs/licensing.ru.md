# Licensing

## Что мы используем

| Component | License | Notes |
|-----------|---------|-------|
| microsoft/vscode (Code - OSS) | MIT | Сохранять `LICENSE.txt`, copyright notices, ThirdPartyNotices |
| AI-HUB IDE overlay (этот репозиторий) | MIT (см. `LICENSE`) | Конфигурация продукта + скрипты + расширение |
| Исходники расширения AI-HUB | Та же политика, что у платформы AI-HUB (MIT в upstream product) | Скопировано из `AI-HUB/apps/vscode-extension` |

## Что мы не должны использовать

- Бинарники по **product** license Microsoft Visual Studio Code
- Microsoft Visual Studio **Marketplace** как backend галереи
- Товарные знаки/логотипы Microsoft, подразумевающие аффилиацию
- Проприетарный Copilot / закрытые компоненты продукта как defaults

## Inventory & notices

- [`licenses/inventory.json`](../licenses/inventory.json)
- [`ThirdPartyNotices.txt`](../ThirdPartyNotices.txt) (добавляйте Electron/native notices из release build)
- Extension SBOM: `node scripts/generate-extension-sbom.mjs` → `build-metadata/extension-sbom.cdx.json`

## Открытые legal / product вопросы (UNVERIFIED)

1. **Trademark:** Конфликтуют ли «AI-HUB IDE» / иконки с чужими знаками — нужен review counsel до публичного маркетинга.
2. **Icons/assets:** Текущий брендинг использует простой SVG из расширения; профессиональные иконки требуют license-clean asset pack.
3. **Open VSX ToS / publisher namespace:** Live publish требует принятия условий Eclipse Open VSX и владения publisher `ai-hub` — **не завершено**, пока не успеет publish с `OVSX_PAT` ([publishing-openvsx.md](publishing-openvsx.md)).
4. **Telemetry:** В продукте `enableTelemetry: false`; подтвердить, что после полного compile mixin в webview templates не осталось residual Microsoft CDN URLs.
5. **Лицензии Electron / native deps:** Нужно добавить агрегированные notices из точного дерева сборки на первом binary release.
6. **Jurisdiction / export:** Compliance self-hosted дистрибуции не оценивалась.

## Notices checklist на каждый релиз

- [ ] Upstream `LICENSE.txt` присутствует в app resources
- [ ] ThirdPartyNotices сгенерированы из сборки
- [ ] Нет Marketplace URL в `product.json`
- [ ] Нет имени продукта Microsoft в UI strings
