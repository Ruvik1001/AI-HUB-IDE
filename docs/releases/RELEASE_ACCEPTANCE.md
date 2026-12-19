# Release acceptance — AI-HUB IDE

**English** | [Русский](RELEASE_ACCEPTANCE.ru.md)

| Item | State |
|------|-------|
| IDE version `0.2.2-preview` | Documented in `IDE_VERSION` + contract |
| VSIX packaging | VERIFIED on release [50520007928](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50520007928); `ai-hub-0.6.0.vsix` |
| Release overwrite | Removed (`--clobber` gone; existing release fails) |
| GitHub Release | preview published: https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.2-preview+oss.1.151.0 from `0cce89e5e5dda5a820c7e60f407430a4b3f95546`. Older tags `ide-v0.1.0-preview+oss.1.151.0`, `ide-v0.2.0-preview+oss.1.151.0`, and `ide-v0.2.1-preview+oss.1.151.0` were not moved. |
| Signing secrets / environments | self-signed update key present in repo secrets; preview manifest signed; Stable refused |
| Stable | refused |
| Windows installer | built unsigned from `8de682d` / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645); isolated smoke PASS; **not claimed** |
| `desktop_installers.claimed` | `[]` |
| Open VSX | not published |

Installer build does not by itself create a claimed platform. Clean VM smoke is still required.
