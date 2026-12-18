# Code - OSS vs Visual Studio Code vs Marketplace (проверенные источники)

Зафиксировано **2026-12-18**. Не подменяйте более старые blog posts для policy decisions.

## Sources

1. [VS Code FAQ — Is VS Code open source?](https://code.visualstudio.com/docs/supporting/faq#_is-vs-code-open-source) (документация Microsoft)
2. Тот же FAQ — ограничения доступа к Marketplace для forks / alternative products
3. Upstream [LICENSE.txt](https://github.com/microsoft/vscode/blob/main/LICENSE.txt) — MIT для исходников репозитория **Code - OSS**
4. [Open VSX wiki — Using Open VSX in VS Code](https://github.com/eclipse-openvsx/openvsx/wiki/Using-Open-VSX-in-VS-Code) (обновлено Feb 2026)

## Distinctions (FAQ Microsoft, paraphrased)

| Artifact | License / nature |
|----------|------------------|
| `github.com/microsoft/vscode` (**Code - OSS**) | MIT source, где разрабатывается редактор |
| Продукт **Visual Studio Code** | Дистрибутив по product license Microsoft с проприетарными ассетами + интеграцией Marketplace |
| **Visual Studio Marketplace** | Предоставляется только для продуктов семейства Visual Studio; **альтернативным продуктам / forks Code - OSS доступ запрещён** |

Microsoft также указывает, что расширения Microsoft, полученные из Marketplace, **не** лицензированы для использования вне семейства Visual Studio (включая forks Code - OSS).

## Политика AI-HUB IDE

- Собирать только из исходников Code - OSS (закреплённый SHA в `UPSTREAM`).
- **Никогда** не настраивать `marketplace.visualstudio.com` (или связанный vsassets CDN) в `product.json`.
- Галерея расширений = **Open VSX** (`https://open-vsx.org/...`) по URL адаптера Eclipse Open VSX.
- Не поставлять товарные знаки Microsoft, иконки продукта VS Code или credentials Marketplace.
- Bundled first-party расширение только из allowlist этого репозитория (`extensions/allowlist.json`).
