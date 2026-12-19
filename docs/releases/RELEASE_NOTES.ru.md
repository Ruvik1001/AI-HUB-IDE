# Заметки AI-HUB IDE 0.2.4-preview

Preview overlay / пакет расширения. Это не Stable desktop distribution.

- Версия продукта IDE: `0.2.4-preview`
- Extension: `ai-hub.ai-hub` `0.6.0`
- Pin Code-OSS: `1.151.0`
- Совместимость с Hub: `0.3.2-pilot` на `/api/v1`
- Local Runtime: `0.1.0`

Встроенный Copilot/Chat chrome отключён. Команды Chat/onboarding открывают чат AI-HUB. Overlay CI ищет leftover тексты VS Code / Copilot. Перевод промптов идёт через аутентифицированный клиент Local Runtime. Из IDE доступны detect/start Local Runtime и скачивание моделей с согласием. В чате можно выбрать локальную модель; inference остаётся в Runtime.

В preview входят `aihub-ide-setup.exe`, `aihub-ide-setup.deb` и архивы исходников `aihub-ide-source.tar.gz` / `aihub-ide-source.zip`. Эти установщики остаются unsigned preview и незаявленными до clean VM smoke.

Самоподписанные update/Authenticode/GPG ключи могут подписывать preview. Checksums записываются после подписи манифеста. Более ранние теги `ide-v0.1.0-preview+oss.1.151.0`, `ide-v0.2.0-preview+oss.1.151.0`, `ide-v0.2.1-preview+oss.1.151.0` и `ide-v0.2.2-preview+oss.1.151.0` остаются опубликованными и не перезаписываются. Stable по-прежнему требует claimed installer и clean VM smoke. Desktop installers не заявлены. Open VSX не опубликован.

English: [RELEASE_NOTES.md](RELEASE_NOTES.md).

Р”Р»СЏ СЃР±РѕСЂРєРё Debian РёСЃРїРѕР»СЊР·СѓРµС‚СЃСЏ С„РёРєСЃРёСЂРѕРІР°РЅРЅР°СЏ СЃСЂРµРґР° Ubuntu 22.04 РґР»СЏ СЃРѕРІРјРµСЃС‚РёРјРѕСЃС‚Рё РёРЅСЃС‚СЂСѓРјРµРЅС‚РѕРІ РѕРїСЂРµРґРµР»РµРЅРёСЏ Р·Р°РІРёСЃРёРјРѕСЃС‚РµР№.
