# Прогресс исполнения — AI-HUB-IDE

**Русский** | [English](PROGRESS.md)

Канонический трекер: `AI-HUB/docs/project-execution/PROGRESS.md`.

| Этап | Статус | SHA аудита | CI |
|------|--------|------------|----|
| 00 | DONE | n/a | n/a |
| 01 | DONE | docs commit `1cc462907f3ff7524ff938bd3c7fbd84a633c414` (аудит стартовал с `d760f6f`) | CI [50420547769](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547769); Overlay [50420547702](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547702) |
| 02–03 | N/A (зона Hub) | | |
| Итерация упаковки VSIX | DONE | `5c6f791a1c7887f3595a142df62c80893a5750b9` | CI [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) success; Overlay [50471095927](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095927) success |
| 04–09 | NOT STARTED | | |

Push: https://github.com/Ruvik1001/AI-HUB-IDE/commit/1cc462907f3ff7524ff938bd3c7fbd84a633c414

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

Этот docs commit фиксирует ID и проверяется на своём SHA.
