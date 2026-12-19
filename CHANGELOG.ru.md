# Changelog (оверлей AI-HUB IDE)

Заметки расширения: [`extensions/ai-hub/CHANGELOG.ru.md`](extensions/ai-hub/CHANGELOG.ru.md).

## [Unreleased]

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
