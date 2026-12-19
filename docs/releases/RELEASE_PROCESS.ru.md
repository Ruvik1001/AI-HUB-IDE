# Процесс релиза — AI-HUB IDE

**Русский** | [English](RELEASE_PROCESS.md)

Версия продукта IDE — `IDE_VERSION` (`0.2.3-preview`). Pin Code-OSS `1.151.0` — движок хоста, не версия IDE. Версия расширения — `0.6.0`.

## Gates

1. Tag `ide-v*` или `workflow_dispatch` с `publish=true`. Push в main не публикует.
2. Точный SHA; CI и Overlay build на этом SHA должны быть `success`.
3. VSIX собирается из lockfile, состав архива проверяется.
4. Overlay preview artifacts, SBOM, LICENSE, notices, SHA-256.
5. Assets preview GitHub Release включают `aihub-ide-setup.exe`, `aihub-ide-setup.deb` и архивы исходников `aihub-ide-source.tar.gz` / `aihub-ide-source.zip`.
6. Существующий GitHub Release для tag отклоняется. `--clobber` не используется. Опубликованные tags не перемещаются.
7. Stable требует signing secrets, claimed installers и smoke install/launch/upgrade/uninstall. Их нет, поэтому Stable отклоняется.
8. Публикация в Open VSX пропускается без подтверждённой publisher authorization.

Desktop installers в preview-релизе остаются незаявленными до clean VM smoke. Overlay packages не являются установщиками.

См. также [docs/release.ru.md](../release.ru.md).
