# Publishing `ai-hub.ai-hub` to Open VSX

## Publisher flow (exact)

1. Create / claim publisher namespace on [Open VSX](https://open-vsx.org/) matching `package.json` `"publisher"` (`ai-hub`).
2. Create a **personal access token** with publish rights (Eclipse Open VSX account).
3. Never commit the token. Export as `OVSX_PAT`.
4. Pre-flight checklist (must pass before publish):

| Check | Command / evidence |
|-------|-------------------|
| Metadata | `publisher`, `name`, `version`, `license`, `repository`, `engines.vscode` |
| README | `extensions/ai-hub/README.md` accurate |
| CHANGELOG | `extensions/ai-hub/CHANGELOG.md` |
| Icon | `media/aihub.svg` (not Microsoft marks) |
| License | MIT in package + LICENSE pointer |
| Tests | `npm test` |
| No secrets in VSIX | review `.vscodeignore` |
| Compat | engines match Code-OSS pin |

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

7. Verify on `https://open-vsx.org/extension/ai-hub/ai-hub`.

## Current status

| Item | State |
|------|-------|
| Package ready in-repo | Yes |
| Open VSX live publish | **NOT DONE** — requires owner `OVSX_PAT` + namespace approval |
| Do not claim published | Until URL above shows the version |

## Security

- Prefer Open VSX over sideload for end users.
- Bundled IDE build still ships the reviewed tree from this repo (allowlist), independent of gallery publish.
