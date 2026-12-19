# Список core-патчей

**Политика:** предпочитать Extension API. Production-ребрендинг onboarding/About/Chat Code-OSS требует ограниченной серии патчей, потому что эти строки живут в TypeScript.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| 0001 | Onboarding, welcome, chat setup, About Code-OSS (`scripts/apply-core-branding.mjs`) | Подписи и команды Chat по умолчанию — core UI, не вклад расширения | Active |

Брендинг по-прежнему сливает overlay `product/product.json` с pin upstream. Упаковка не задаёт `quality`. `defaultChatAgent` остаётся stub без Copilot (`aihub.disabled-chat-agent`), чтобы bundled `ai-hub.ai-hub` можно было обновлять. Команды Chat/onboarding переписываются на `aihub.openChat`. Папки Copilot, SDK/runtime, `copilot-shim` и `copilot.iss` удаляются из payload.

CI gate: `node scripts/grep-packaged-ui.mjs` по брендированным деревьям / packaged UI.
