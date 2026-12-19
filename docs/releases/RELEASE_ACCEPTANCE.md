# Release acceptance — AI-HUB IDE

**English** | [Русский](RELEASE_ACCEPTANCE.ru.md)

| Item | State |
|------|-------|
| IDE version `0.1.0-preview` | Documented in `IDE_VERSION` + contract |
| VSIX packaging | VERIFIED on `5c6f791` / CI `50471095923` |
| Release overwrite | Removed (`--clobber` gone; existing release fails) |
| GitHub Release | preview published: https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.1.0-preview+oss.1.151.0 from `6b0313e788c31709270826b683cfc6559f3cf8ff`; do not overwrite |
| Signing secrets / environments | empty (`0` / `0`) |
| Stable | refused |
| Windows installer | built unsigned from `8de682d` / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645); isolated smoke PASS; **not claimed** |
| `desktop_installers.claimed` | `[]` |
| Open VSX | not published |

Installer build does not by itself create a claimed platform. Clean VM smoke is still required.
