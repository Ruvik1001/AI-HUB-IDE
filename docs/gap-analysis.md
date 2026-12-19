# Gap analysis: Code-OSS vs AI-HUB IDE needs

| Capability | Code-OSS 1.151.0 | AI-HUB need | Plan |
|------------|------------------|-------------|---------|
| MIT editor core | Yes | Yes | Fetch pinned SHA |
| Microsoft branding / Marketplace | Not in OSS defaults; present in VS Code product | Must avoid | Custom `product.json`; no Marketplace URL |
| Hub chat + PC bridge | No | Yes | Built-in / bundled `extensions/ai-hub` |
| Connect to AI-HUB API | No | URL + auth + health/compat | Extension commands + SecretStorage |
| Provider credentials in IDE | N/A | Forbidden in plaintext | Server-side hub secrets; IDE stores only hub JWT in SecretStorage |
| Auto-update to Microsoft channel | VS Code only | Own / disabled | Disable Microsoft update endpoints |
| Copilot default agent in product.json | Present in upstream product.json; 1.151.0 also packages `extensions/copilot` | Must not ship as dependency | Keep a required non-Copilot `defaultChatAgent` stub (onboarding asserts the object) and strip `extensions/copilot` from the packaged payload |
| Core UI patches | — | Prefer none | Extension views first; patches/ only if no API |
| Multi-platform installers | Upstream CI | Later | Document matrix; claim only tested hosts |

## Out of scope for Prompt 12

- Forking AI-HUB backend into the editor
- Microsoft proprietary assets
- Claiming macOS/Linux builds without running them
