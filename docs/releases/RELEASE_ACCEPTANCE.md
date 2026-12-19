# Release acceptance — AI-HUB IDE

**English** | [Русский](RELEASE_ACCEPTANCE.ru.md)

| Item | State |
|------|-------|
| IDE version `0.2.1-preview` | Documented in `IDE_VERSION` + contract |
| VSIX packaging | VERIFIED on release [50507295213](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507295213); `ai-hub-0.6.0.vsix` |
| Release overwrite | Removed (`--clobber` gone; existing release fails) |
| GitHub Release | preview published: https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.1-preview+oss.1.151.0 from `c2e78995fcce6be2fdd0743e3f75df26f18a410f`. Older tags `ide-v0.1.0-preview+oss.1.151.0` and `ide-v0.2.0-preview+oss.1.151.0` were not moved. |
| Signing secrets / environments | self-signed update key present in repo secrets; preview manifest signed; Stable refused |
| Stable | refused |
| Windows installer | built unsigned from `8de682d` / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645); isolated smoke PASS; **not claimed** |
| `desktop_installers.claimed` | `[]` |
| Open VSX | not published |

Installer build does not by itself create a claimed platform. Clean VM smoke is still required.
