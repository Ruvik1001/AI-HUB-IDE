# Публикация `ai-hub.ai-hub` в Open VSX

## Publisher flow (точно)

1. Создать / заявить publisher namespace на [Open VSX](https://open-vsx.org/), совпадающий с `"publisher"` в `package.json` (`ai-hub`).
2. Создать **personal access token** с правами publish (аккаунт Eclipse Open VSX).
3. Никогда не коммитить токен. Экспортировать как `OVSX_PAT`.
4. Pre-flight checklist (должен пройти до publish):

| Check | Command / evidence |
|-------|-------------------|
| Metadata | `publisher`, `name`, `version`, `license`, `repository`, `engines.vscode` |
| README | `extensions/ai-hub/README.md` актуален |
| CHANGELOG | `extensions/ai-hub/CHANGELOG.md` |
| Icon | `media/aihub.svg` (не знаки Microsoft) |
| License | MIT в пакете + указатель на LICENSE |
| Tests | `npm test` |
| No secrets in VSIX | проверить `.vscodeignore` |
| Compat | engines соответствуют pin Code-OSS |

5. Package:

```bash
cd extensions/ai-hub
npm ci
npm run package   # produces ai-hub-*.vsix via local @vscode/vsce and verifies contents
node ../../scripts/verify-vsix.mjs
```

6. Publish:

```bash
npx ovsx publish ai-hub-*.vsix -p "$OVSX_PAT"
# CLI: https://www.npmjs.com/package/ovsx
```

7. Проверить на `https://open-vsx.org/extension/ai-hub/ai-hub`.

## Текущий статус

| Item | State |
|------|-------|
| Package ready in-repo | Yes |
| Open VSX live publish | **NOT DONE** — нужен owner `OVSX_PAT` + approval namespace |
| Do not claim published | Пока URL выше не показывает версию |

## Security

- Для конечных пользователей предпочтителен Open VSX, а не sideload.
- Bundled IDE build по-прежнему поставляет reviewed tree из этого репозитория (allowlist), независимо от gallery publish.
