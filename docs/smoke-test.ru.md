# Smoke test checklist

Окружение: developer-сборка Code-OSS с закреплённого SHA + AI-HUB product overlay + расширение `ai-hub`.

1. [ ] Приложение запускается (заголовок окна / about показывает **AI-HUB IDE** / имя, производное от Code-OSS, из `product.json`, не «Visual Studio Code»).
2. [ ] Activity bar показывает view container **AI Hub**.
3. [ ] Command Palette: выполняется `AI Hub: Connection Diagnostics`.
4. [ ] При поднятом test API (`GET /readyz` 200): diagnostics сообщает **reachable** + поля version/compat.
5. [ ] Login через `AI Hub: Login` сохраняет токены в SecretStorage (setting `aihub.token` остаётся пустым).
6. [ ] Chat webview открывается.
7. [ ] Нет prompts Marketplace; галерея расширений — не Microsoft Marketplace.

Фиксируйте результаты в `build-metadata/SMOKE_RESULT.md`.
