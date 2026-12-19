# Приёмка релиза — AI-HUB IDE

**Русский** | [English](RELEASE_ACCEPTANCE.md)

| Пункт | Состояние |
|------|-----------|
| Версия IDE `0.1.0-preview` | В `IDE_VERSION` + contract |
| Упаковка VSIX | VERIFIED на `5c6f791` / CI `50471095923` |
| Перезапись релиза | Убрана (`--clobber` удалён; существующий release даёт отказ) |
| GitHub Release | в этой итерации **не опубликован** |
| Signing secrets / environments | пусто (`0` / `0`) |
| Stable | отказ |
| `desktop_installers.claimed` | `[]` |
| Open VSX | не опубликован |

Сборка installer, если позже выполнится, сама по себе не делает платформу claimed.
