# Changelog (оверлей AI-HUB IDE)

Заметки расширения: [`extensions/ai-hub/CHANGELOG.ru.md`](extensions/ai-hub/CHANGELOG.ru.md).

## [Unreleased]

### Упаковка VSIX расширения

- Исправлен entrypoint VSIX `./out/src/extension.js`, в пакет входят скомпилированные runtime-модули
- Закреплён `@vscode/vsce@3.7.1`; CI собирает пакет из lockfile и проверяет состав архива

### Community / OSS (Prompt 22)

- CONTRIBUTING, CODE_OF_CONDUCT, MAINTAINERS, community support/triage/cadence/deprecation docs
- GitHub Issue/PR templates; `scripts/dev_check.*` one-command extension path
- OSS readiness checklist (честный Partial по signed stable / live screenshots)
