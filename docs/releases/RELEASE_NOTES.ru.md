# Заметки AI-HUB IDE 0.2.1-preview

Preview overlay / пакет расширения. Это не Stable desktop distribution.

- Версия продукта IDE: `0.2.1-preview`
- Extension: `ai-hub.ai-hub` `0.6.0`
- Pin Code-OSS: `1.151.0`
- Совместимость с Hub: `0.3.0-pilot` на `/api/v1`
- Local Runtime: `0.1.0`

Payload Copilot вырезан. Команды Chat/onboarding открывают чат AI-HUB. Overlay CI ищет leftover тексты VS Code / Copilot. Из IDE доступны detect/start Local Runtime и скачивание моделей с согласием. В чате можно выбрать локальную модель; inference остаётся в Runtime.

Самоподписанные update/Authenticode/GPG ключи могут подписывать preview. Checksums записываются после подписи манифеста. Более ранний GitHub Release `ide-v0.2.0-preview+oss.1.151.0` оставлен как есть и не перезаписывается: post-publish checksum verify не прошёл, потому что `release.json` подписали после `SHA256SUMS.txt`. Stable по-прежнему требует claimed installer и clean VM smoke. Desktop installers не заявлены. Open VSX не опубликован.

English: [RELEASE_NOTES.md](RELEASE_NOTES.md).
