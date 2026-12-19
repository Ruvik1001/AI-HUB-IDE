# Приёмка релиза — AI-HUB IDE

**Русский** | [English](RELEASE_ACCEPTANCE.md)

| Пункт | Состояние |
|------|-----------|
| Версия IDE `0.2.1-preview` | В `IDE_VERSION` + contract |
| Упаковка VSIX | VERIFIED на релизе [50507295213](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507295213); `ai-hub-0.6.0.vsix` |
| Перезапись релиза | Убрана (`--clobber` удалён; существующий release даёт отказ) |
| GitHub Release | preview опубликован: https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.1-preview+oss.1.151.0 с `c2e78995fcce6be2fdd0743e3f75df26f18a410f`. Старые tags `ide-v0.1.0-preview+oss.1.151.0` и `ide-v0.2.0-preview+oss.1.151.0` не перемещались. |
| Signing secrets / environments | самоподписанный update key есть в secrets репозитория; preview-манифест подписан; Stable отказ |
| Stable | отказ |
| Windows installer | собран unsigned с `8de682d` / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645); isolated smoke PASS; **не заявлен** |
| `desktop_installers.claimed` | `[]` |
| Open VSX | не опубликован |

Сборка installer сама по себе не делает платформу claimed. По-прежнему нужен clean VM smoke.
