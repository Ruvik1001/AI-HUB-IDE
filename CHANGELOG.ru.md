# Changelog (оверлей AI-HUB IDE)

Заметки расширения: [`extensions/ai-hub/CHANGELOG.ru.md`](extensions/ai-hub/CHANGELOG.ru.md).

## [Unreleased]

### Production IDE

- Удаление leftover Copilot runtime и перевод Chat/onboarding на `aihub.openChat`
- Ребрендинг строк Code-OSS; CI grep leftover VS Code / Copilot
- Detect/start Local Runtime, скачивание моделей и явная загрузка Load из IDE
- Opt-in локальный перевод промптов; fail open без Runtime
- Режимы wait и monitor для задач Hub
- Независимые версии: IDE `0.2.2-preview`, расширение `0.6.0`
- Встроенный Copilot/Chat chrome отключён; чат IDE — AI-HUB chat
- Перевод промптов идёт через аутентифицированный клиент Local Runtime
- Checksums считаются после подписи манифеста, чтобы `release.json` сходился при повторной загрузке
- Preview GitHub Release кладёт `aihub-ide-setup.exe`, `aihub-ide-setup.deb` и архивы исходников


### Сборка Windows installer

- Брендинг накладывается на upstream `product.json` Code-OSS, файл больше не заменяется целиком
- OSS-дистрибутив не помечается `quality: stable` (этот путь требует AppX context-menu metadata)
- `signtool.exe` из Windows SDK добавляется в PATH, чтобы unsigned-preview упаковка завершалась без Authenticode secrets
- Поле `quality` не задаётся, чтобы Code-OSS пропускал генерацию Node compile-cache (она запускает упакованный GUI)
- Загрузки `@vscode/ripgrep` аутентифицируются и предзагружают prebuilt-архив, чтобы `pnpm install` установщика не падал на unauthenticated API 403
- Перед Inno setup выполняется `vscode-win32-x64-inno-updater`, чтобы в payload появился `tools/inno_updater.exe`
- Поле `builtInExtensionsEnabledWithAutoUpdates` остаётся пустым массивом, чтобы CLI установленной IDE мог ставить VSIX
- Сохраняется обязательный stub `defaultChatAgent`, чтобы onboarding Code-OSS 1.151.0 запускал workbench, без ID и endpoint GitHub Copilot
- Из packaged payload удаляется upstream-папка `extensions/copilot`, чтобы installer не поставлял Copilot как компонент по умолчанию

### Сборка Windows installer

- Сначала собирается payload `vscode-win32-x64`, затем Inno user/system setup
- Берутся только `*Setup*.exe`; обычный бинарник редактора не считается установщиком

### Release engineering

- Независимая версия продукта IDE `0.1.0-preview` (`IDE_VERSION`); Code-OSS `1.151.0` остаётся pin хоста
- Release workflow требует CI/Overlay на точном SHA, собирает и проверяет VSIX и отказывается перезаписывать существующий GitHub Release

### Упаковка VSIX расширения

- Исправлен entrypoint VSIX `./out/src/extension.js`, в пакет входят скомпилированные runtime-модули
- Закреплён `@vscode/vsce@3.7.1`; CI собирает пакет из lockfile и проверяет состав архива

### Community / OSS (Prompt 22)

- CONTRIBUTING, CODE_OF_CONDUCT, MAINTAINERS, community support/triage/cadence/deprecation docs
- GitHub Issue/PR templates; `scripts/dev_check.*` one-command extension path
- OSS readiness checklist (честный Partial по signed stable / live screenshots)
