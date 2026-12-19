# Execution progress — AI-HUB-IDE

**English** | [Русский](PROGRESS.ru.md)

Canonical tracker: sibling `AI-HUB/docs/project-execution/PROGRESS.md`.

| Stage | Status | IDE SHA at audit | CI on that SHA |
|-------|--------|------------------|----------------|
| 00_MASTER_RULES | DONE | n/a | n/a |
| 01_AUDIT_BASELINE | DONE | docs commit `1cc462907f3ff7524ff938bd3c7fbd84a633c414` (audit started at `d760f6f`) | CI [50420547769](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547769) success; Overlay [50420547702](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547702) success |
| 02–03 | N/A (Hub-owned) | | |
| VSIX packaging iteration | DONE | `5c6f791a1c7887f3595a142df62c80893a5750b9` | CI [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) success; Overlay [50471095927](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095927) success |
| 04–09 | NOT STARTED | | |

Push: https://github.com/Ruvik1001/AI-HUB-IDE/commit/1cc462907f3ff7524ff938bd3c7fbd84a633c414

A follow-up commit that only records these IDs must be verified on its own SHA.

## VSIX packaging iteration (05-adjacent close-out)

| Field | Value |
|-------|--------|
| Commit | [`5c6f791a1c7887f3595a142df62c80893a5750b9`](https://github.com/Ruvik1001/AI-HUB-IDE/commit/5c6f791a1c7887f3595a142df62c80893a5750b9) |
| CI | [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) **success** on `5c6f791` |
| Overlay | [50471095927](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095927) **success** on `5c6f791` |
| Local clean-tree VSIX | `ai-hub-0.5.4.vsix` 93380 bytes; `main=./out/src/extension.js`; 35 runtime modules |
| Tests | typecheck PASS; 52 passed |
| npm audit | `--audit-level=high` PASS; **7 moderate** remain in `@vscode/vsce@3.7.1` chain (`css-what`, `glob`, `minimatch`) |
| CI gates | lockfile `npm ci`; `vsce package`; `verify-vsix.mjs`; audit high+ |

This docs commit records those IDs and must be verified on its own SHA.
