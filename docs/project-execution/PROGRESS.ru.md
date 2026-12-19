# Прогресс исполнения — AI-HUB-IDE

**Русский** | [English](PROGRESS.md)

Канонический трекер: `AI-HUB/docs/project-execution/PROGRESS.md`.

| Этап | Статус | SHA | CI |
|------|--------|-----|----|
| 00 | DONE | n/a | n/a |
| 01 | DONE | docs commit `1cc462907f3ff7524ff938bd3c7fbd84a633c414` (аудит стартовал с `d760f6f`) | CI [50420547769](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547769); Overlay [50420547702](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547702) |
| 02–03 | N/A (зона Hub) | | |
| Итерация упаковки VSIX | DONE | `5c6f791a1c7887f3595a142df62c80893a5750b9` | CI [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) success; Overlay [50471095927](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095927) success |
| 04 | DONE | `088602d37b1b2a7949ff01270c9f60eca201f4a0` | CI [50504223679](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223679) success; Overlay [50504223731](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223731) success |
| 05 | DONE | `5c6f791a1c7887f3595a142df62c80893a5750b9` | CI [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) success |
| 06 | DONE | `6b0313e788c31709270826b683cfc6559f3cf8ff` | preview release [50472462358](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50472462358); Hub preview остаётся BLOCKED на стороне Hub |
| 07 | DONE | `8de682d955c9590262d0ce6347137c5b6495c72f` | CI [50491762838](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491762838); installer [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645) |
| 08 | N/A (kit Hub) | | |
| 09 | BLOCKED | | нужна ротация доступа и non-root SSH |

Последующий commit только с этими ID проверяется на своём SHA.

## Итерация упаковки VSIX

| Поле | Значение |
|------|----------|
| Commit | [`5c6f791a1c7887f3595a142df62c80893a5750b9`](https://github.com/Ruvik1001/AI-HUB-IDE/commit/5c6f791a1c7887f3595a142df62c80893a5750b9) |
| CI | [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) **success** на `5c6f791` |
| Overlay | [50471095927](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095927) **success** на `5c6f791` |
| Локальный VSIX из чистого дерева | `ai-hub-0.5.4.vsix` 93380 байт; `main=./out/src/extension.js`; 35 runtime-модулей |
| Tests | typecheck PASS; 52 passed |
| npm audit | `--audit-level=high` PASS; остаются **7 moderate** в цепочке `@vscode/vsce@3.7.1` (`css-what`, `glob`, `minimatch`) |
| CI gates | lockfile `npm ci`; `vsce package`; `verify-vsix.mjs`; audit high+ |

## Доказательства промптов 06 / 07

| Поле | Значение |
|------|----------|
| Preview release SHA | `6b0313e788c31709270826b683cfc6559f3cf8ff` |
| Preview URL | https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.1.0-preview+oss.1.151.0 |
| Release VSIX | 93273 байт; SHA-256 `a2c4a3a1c00996b0054151525f92a0744ef1e8b97f3b2002d6f65a1998d76e12` |
| Installer SHA | `8de682d955c9590262d0ce6347137c5b6495c72f` |
| CI / Overlay / installer | [50491762838](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491762838) / [50491762855](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491762855) / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645) все **success** |
| Setup EXE | 238346903 байт; SHA-256 `dcbda1a246f423ace6b680429bec269d6daf715b076d5c43e73abdb00fd5eef7`; unsigned |
| Claimed platforms | `desktop_installers.claimed=[]` |
| Isolated smoke | install/launch/upgrade/uninstall PASS в `%TEMP%`; clean VM NOT RUN |
| CLI VSIX в собранную IDE | FAIL: built-in `ai-hub.ai-hub` нельзя обновить, пока quality не задан |

Этот docs commit фиксирует ID и проверяется на своём SHA.

## Итерация production IDE

| Поле | Значение |
|------|----------|
| Feature SHA | `088602d37b1b2a7949ff01270c9f60eca201f4a0` |
| CI / Overlay | [50504223679](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223679) / [50504223731](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223731) **success** |
| Overlay grep | clean на linux-x64 и windows-x64 |
| Тесты расширения | 56 passed |
| Версии | IDE `0.2.1-preview`, расширение `0.6.0`, Hub `0.3.0-pilot` |
| Локальный чат | model `local` вызывает loopback Runtime; inference не идёт в Extension Host |
| Подпись | самоподписанные secrets есть; Stable запрещён без claimed installer и clean VM smoke |
| Предыдущий preview | `ide-v0.1.0-preview+oss.1.151.0` опубликован и не перезаписывается |

Этот docs commit фиксирует ID и проверяется на своём SHA.

## Закрытие preview-релиза

| Поле | Значение |
|------|----------|
| SHA релиза | `c2e78995fcce6be2fdd0743e3f75df26f18a410f` |
| CI / Overlay | [50507021058](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507021058) / [50507020888](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507020888) **success** |
| Release workflow | [50507295213](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507295213) **success** |
| Preview URL | https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.1-preview+oss.1.151.0 |
| Подпись | `release.json` подписан; `verify-update-manifest` OK после re-download; checksums после подписи |
| Overlay grep | clean |
| Load path | Load в Local AI Manager + mapping catalog-id на Hub `93c59bd` |
| Сохранённые tags | `ide-v0.1.0-preview+oss.1.151.0` не перемещался. `ide-v0.2.0-preview+oss.1.151.0` оставлен опубликованным; workflow упал на checksum и не перезаписывался |
| Stable | отказ без claimed installer и clean VM smoke |
| Dedicated server | BLOCKED; утёкший пароль не использовался |

Этот docs commit фиксирует ID и проверяется на своём SHA.

## Preview 0.2.2-preview

| Поле | Значение |
|------|----------|
| SHA релиза | `0cce89e5e5dda5a820c7e60f407430a4b3f95546` |
| CI / Overlay | [50519541969](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50519541969) / [50519541952](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50519541952) **success** |
| Release workflow | [50520007928](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50520007928) **success** |
| Preview URL | https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.2-preview+oss.1.151.0 |
| Подпись | `release.json` подписан; `verify-update-manifest` OK после re-download; checksums после подписи |
| Overlay grep | clean |
| Версии | IDE `0.2.2-preview`, расширение `0.6.0`, Hub `0.3.1-pilot` |
| Сохранённые tags | `ide-v0.1.0-preview+oss.1.151.0`, `ide-v0.2.0-preview+oss.1.151.0` и `ide-v0.2.1-preview+oss.1.151.0` не перемещались |
| Stable | отказ без claimed installer и clean VM smoke |
| Dedicated server | BLOCKED; утёкший пароль не использовался |

Этот docs commit фиксирует ID и проверяется на своём SHA.
