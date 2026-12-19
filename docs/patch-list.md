# Core patch list

**Policy:** prefer Extension API. Production rebrand of Code-OSS onboarding/About/Chat requires a limited patch series because those strings live in TypeScript.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| 0001 | Code-OSS onboarding, welcome, chat setup, About (`scripts/apply-core-branding.mjs`) | Labels and default Chat commands are core UI, not extension contributions | Active |

Product branding still merges overlay `product/product.json` onto the pinned upstream file. Packaging omits `quality`. `defaultChatAgent` stays a non-Copilot stub (`aihub.disabled-chat-agent`) so the bundled `ai-hub.ai-hub` extension can still be updated. Chat/onboarding commands are rewritten to `aihub.openChat`. Built-in Chat is disabled with `chat.disableAIFeatures`; the Agents Window title-bar button, welcome Agents banner, and built-in Chat status entry are hidden. The Copilot extension, `copilot-shim`, and `copilot.iss` are stripped; compile-required `agentHost` Copilot modules stay in the source cache. Branding leaves CSP-hashed webview HTML unchanged so chat webviews can boot.

CI gate: `node scripts/grep-packaged-ui.mjs` on branded trees / packaged UI.
