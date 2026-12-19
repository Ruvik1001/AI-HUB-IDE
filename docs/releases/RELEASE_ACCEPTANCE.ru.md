# Приёмка релиза — AI-HUB IDE

**Русский** | [English](RELEASE_ACCEPTANCE.md)

| Пункт | Состояние |
|------|-----------|
| Версия IDE `0.1.0-preview` | В `IDE_VERSION` + contract |
| Упаковка VSIX | VERIFIED на `5c6f791` / CI `50471095923` |
| Перезапись релиза | Убрана (`--clobber` удалён; существующий release даёт отказ) |
| GitHub Release | preview опубликован: https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.1.0-preview+oss.1.151.0 с `6b0313e788c31709270826b683cfc6559f3cf8ff`; не перезаписывать |
| Signing secrets / environments | пусто (`0` / `0`) |
| Stable | отказ |
| Windows installer | собран unsigned с `8de682d` / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645); isolated smoke PASS; **не заявлен** |
| `desktop_installers.claimed` | `[]` |
| Open VSX | не опубликован |

Сборка installer сама по себе не делает платформу claimed. По-прежнему нужен clean VM smoke.
