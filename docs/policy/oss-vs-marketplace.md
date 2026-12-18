# Code - OSS vs Visual Studio Code vs Marketplace (verified sources)

Captured **2026-12-18**. Do not substitute older blog posts for policy decisions.

## Sources

1. [VS Code FAQ — Is VS Code open source?](https://code.visualstudio.com/docs/supporting/faq#_is-vs-code-open-source) (Microsoft docs)
2. Same FAQ — Marketplace access restrictions for forks / alternative products
3. Upstream [LICENSE.txt](https://github.com/microsoft/vscode/blob/main/LICENSE.txt) — MIT for **Code - OSS** repository source
4. [Open VSX wiki — Using Open VSX in VS Code](https://github.com/eclipse-openvsx/openvsx/wiki/Using-Open-VSX-in-VS-Code) (updated Feb 2026)

## Distinctions (Microsoft FAQ, paraphrased)

| Artifact | License / nature |
|----------|------------------|
| `github.com/microsoft/vscode` (**Code - OSS**) | MIT source where the editor is developed |
| **Visual Studio Code** product | Microsoft product license distribution with proprietary assets + Marketplace integration |
| **Visual Studio Marketplace** | Provided for Visual Studio family products only; **alternative products / Code - OSS forks are not permitted to access it** |

Microsoft also states Marketplace-acquired Microsoft extensions are **not** licensed for use outside the Visual Studio family (including forks of Code - OSS).

## AI-HUB IDE policy

- Build from Code - OSS source only (pinned SHA in `UPSTREAM`).
- **Never** configure `marketplace.visualstudio.com` (or related vsassets CDN) in `product.json`.
- Extension gallery = **Open VSX** (`https://open-vsx.org/...`) per Eclipse Open VSX adapter URLs.
- Do not ship Microsoft trademarks, VS Code product icons, or Marketplace credentials.
- Bundled first-party extension only from this repo’s allowlist (`extensions/allowlist.json`).
