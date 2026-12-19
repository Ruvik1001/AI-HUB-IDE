# Процесс релиза — AI-HUB IDE

**Русский** | [English](RELEASE_PROCESS.md)

Версия продукта IDE — `IDE_VERSION` (`0.2.2-preview`). Pin Code-OSS `1.151.0` — движок хоста, не версия IDE. Версия расширения — `0.6.0`.

## Gates

1. Tag `ide-v*` или `workflow_dispatch` с `publish=true`. Push в main не публикует.
2. Точный SHA; CI и Overlay build на этом SHA должны быть `success`.
3. VSIX собирается из lockfile, состав архива проверяется.
4. Overlay preview artifacts, SBOM, LICENSE, notices, SHA-256.
5. Существующий GitHub Release для tag отклоняется. `--clobber` не используется. Опубликованные tags не перемещаются.
6. Stable требует signing secrets, claimed installers и smoke install/launch/upgrade/uninstall. Их нет, поэтому Stable отклоняется.
7. Публикация в Open VSX пропускается без подтверждённой publisher authorization.

Desktop installers остаются незаявленными. Overlay packages не являются установщиками.

См. также [docs/release.ru.md](../release.ru.md).
