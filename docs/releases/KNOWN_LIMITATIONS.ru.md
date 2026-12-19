# Известные ограничения — AI-HUB IDE

- Desktop installers не заявлены (`desktop_installers.claimed = []`).
- Overlay packages не являются установщиком Windows/Linux.
- Сборки — unsigned-preview без signing secrets.
- Open VSX не опубликован.
- macOS / ARM не заявлены.
- Канал Stable отклоняется без подписи, claimed installers и smoke.
- About по-прежнему перечисляет `@github/copilot` и `@microsoft/copilot-sdk`, даже после удаления каталога packaged Copilot.
- Onboarding, welcome и chat всё ещё показывают upstream-тексты VS Code / GitHub Copilot.
- CLI `--install-extension` для `ai-hub.ai-hub` в собранную IDE завершается ошибкой, пока `quality` продукта не задан: встроенное расширение считается built-in.
- Тихое обновление внутри workspace Cursor может упасть, если редактор держит `node_modules.asar`.

English: [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).
