# Release, signing, updates

## Channels

См. [`channels/README.md`](../channels/README.md).

| Channel | When to use |
|---------|-------------|
| `stable` | Только подписанные манифесты; заявленные платформы; smoke green |
| `preview` | Артефакты CI по умолчанию; может быть `unsigned: true` без секретов подписи |
| `nightly` | Опциональные scheduled builds; без SLA |

## Artifact metadata (каждый build)

Создаётся `scripts/write-artifact-metadata.mjs` в `dist-artifacts/<platform>/`:

- `upstreamSha` / `upstreamTag`
- `downstreamCommit`
- `extensionVersion`
- `buildEnvironment` (Node, runner, CI run id)
- `dependencyLockRef` (extension lock sha256)
- per-file digests `sha256`
- ссылки на SBOM / ThirdPartyNotices

## Signing & provenance

1. **Подпись манифеста** — Ed25519 над каноническим release JSON (`scripts/lib/update-manifest.mjs`). Публичный ключ: `channels/update-public-key.pem`. Приватный ключ: Actions secret `UPDATE_SIGNING_KEY_PEM`.
2. **Stable** требует валидную подпись и `unsigned: false`.
3. Без credentials workflows выпускают **только `unsigned-preview`** и не должны публиковать в `channels/stable.json`.
4. **SBOM** — `build-metadata/extension-sbom.cdx.json` (+ upload в release workflow).
5. **Provenance** — GitHub Actions `actions/attest-build-provenance` на release, когда позволяют permissions; иначе фиксируйте `GITHUB_RUN_ID` в metadata как audit trail.
6. **Code signing / notarization** (OS installers) — **не настроено**. Electron installers не заявлены; когда появятся credentials, добавьте шаги Apple notarization / Authenticode до продвижения stable installers.

### Ограничения unsigned preview

- ОС может предупреждать при запуске (SmartScreen / Gatekeeper), когда появятся Electron binaries.
- Не подходит для канала `stable` или enterprise default pin.
- Целостность по-прежнему через sha256, если на preview есть подписанный манифест.

## Updater rules

Реализовано в `scripts/lib/update-manifest.mjs` (проверено в CI):

- Только same-channel (без silent promote preview → stable)
- Отклонять downgrade / releaseId replay без `adminOverride`
- Проверять подпись + sha256 артефакта до установки

## Rollback / disable / enterprise pin

| Goal | How |
|------|-----|
| Отключить обновления | Установить `update.mode` / channel policy в none; enterprise: блокировать update URL |
| Закрепить версию | Enterprise policy задаёт список разрешённых `version` + `releaseId` |
| Rollback | Автоматический downgrade не поддерживается; используйте `adminOverride` + предыдущий артефакт или переустановите prior overlay package |
| IDE vs server | Закрепляйте независимо — см. `docs/api-matrix.md` |

## Release checklist

1. Pin в `UPSTREAM` без изменений, если sync не намеренный (Prompt sync workflow).
2. Gallery guard + patch-surface + тесты расширения — green.
3. Overlay smoke green на **всех заявленных** платформах.
4. Metadata + SBOM + notices приложены к GitHub Release.
5. Подписать манифест → дописать в `channels/<channel>.json`.
6. Тег `ide-vX.Y.Z+oss.<UPSTREAM_TAG>`.

## Upgrade test matrix (обязательно до расширения claims)

- Чистая установка overlay package
- Upgrade с предыдущего stable (settings/extensions/workspaces сохраняются под `dataFolderName` `.aihub-ide`)
- Подключение к self-hosted AI-HUB Server (`docs/api-matrix.md`)
- Несовместимый API → actionable сообщение
- Подделанная подпись отклоняется
- Неверный канал не может promote в stable
- Источник обновления расширения = только Open VSX / bundled allowlist
