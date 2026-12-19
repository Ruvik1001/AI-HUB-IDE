# Core patch list

**Policy:** prefer Extension API. Production rebrand of Code-OSS onboarding/About/Chat requires a limited patch series because those strings live in TypeScript.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| 0001 | Code-OSS onboarding, welcome, chat setup, About (`scripts/apply-core-branding.mjs`) | Labels and default Chat commands are core UI, not extension contributions | Active |

Product branding still merges overlay `product/product.json` onto the pinned upstream file. Packaging omits `quality`. `defaultChatAgent` stays a non-Copilot stub (`aihub.disabled-chat-agent`) so the bundled `ai-hub.ai-hub` extension can still be updated. Chat/onboarding commands are rewritten to `aihub.openChat`. Copilot folders, SDK/runtime, `copilot-shim`, and `copilot.iss` are stripped from payloads.

CI gate: `node scripts/grep-packaged-ui.mjs` on branded trees / packaged UI.
