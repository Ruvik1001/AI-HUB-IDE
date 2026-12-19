# Execution progress — AI-HUB-IDE

**English** | [Русский](PROGRESS.ru.md)

Canonical tracker: sibling `AI-HUB/docs/project-execution/PROGRESS.md`.

| Stage | Status | IDE SHA at audit | CI on that SHA |
|-------|--------|------------------|----------------|
| 00_MASTER_RULES | DONE | n/a | n/a |
| 01_AUDIT_BASELINE | DONE | docs commit `1cc462907f3ff7524ff938bd3c7fbd84a633c414` (audit started at `d760f6f`) | CI [50420547769](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547769) success; Overlay [50420547702](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50420547702) success |
| 02–03 | N/A (Hub-owned) | | |
| VSIX packaging iteration | DONE | `5c6f791a1c7887f3595a142df62c80893a5750b9` | CI [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) success; Overlay [50471095927](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095927) success |
| 04_IDE_BRANDING_PRODUCTIZATION | DONE | `088602d37b1b2a7949ff01270c9f60eca201f4a0` | CI [50504223679](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223679) success; Overlay [50504223731](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223731) success |
| 05_VSCODE_EXTENSION_PRODUCTIZATION | DONE | `5c6f791a1c7887f3595a142df62c80893a5750b9` | CI [50471095923](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50471095923) success |
| 06_RELEASE_AUTOMATION_AND_PUBLISHING | DONE | `6b0313e788c31709270826b683cfc6559f3cf8ff` | preview release [50472462358](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50472462358); Hub preview remains Hub-owned BLOCKED |
| 07_LOCAL_ARTIFACTS_PACKAGE | DONE | `8de682d955c9590262d0ce6347137c5b6495c72f` | CI [50491762838](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491762838); installer [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645) |
| 08 | N/A (Hub-owned kit) | | |
| 09_PC_HANDOFF_DEPLOY_AND_TEST | BLOCKED | | access rotation and non-root SSH required |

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

## Prompt 06 / 07 evidence

| Field | Value |
|-------|--------|
| Preview release SHA | `6b0313e788c31709270826b683cfc6559f3cf8ff` |
| Preview URL | https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.1.0-preview+oss.1.151.0 |
| Release VSIX | 93273 bytes; SHA-256 `a2c4a3a1c00996b0054151525f92a0744ef1e8b97f3b2002d6f65a1998d76e12` |
| Installer SHA | `8de682d955c9590262d0ce6347137c5b6495c72f` |
| CI / Overlay / installer | [50491762838](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491762838) / [50491762855](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491762855) / [50491897645](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50491897645) all **success** |
| Setup EXE | 238346903 bytes; SHA-256 `dcbda1a246f423ace6b680429bec269d6daf715b076d5c43e73abdb00fd5eef7`; unsigned |
| Claimed platforms | `desktop_installers.claimed=[]` |
| Isolated smoke | install/launch/upgrade/uninstall PASS under `%TEMP%`; clean VM NOT RUN |
| CLI VSIX into rebuilt IDE | FAIL: built-in `ai-hub.ai-hub` cannot be updated while quality is undefined |

This docs commit records those IDs and must be verified on its own SHA.

## Production IDE iteration

| Field | Value |
|-------|--------|
| Feature SHA | `088602d37b1b2a7949ff01270c9f60eca201f4a0` |
| CI / Overlay | [50504223679](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223679) / [50504223731](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50504223731) **success** |
| Overlay grep | clean on linux-x64 and windows-x64 |
| Extension tests | 56 passed |
| Versions | IDE `0.2.1-preview`, extension `0.6.0`, Hub `0.3.0-pilot` |
| Local chat | model `local` calls loopback Runtime; inference stays out of Extension Host |
| Signing | self-signed secrets present; Stable refused without claimed installers and clean VM smoke |
| Previous preview | `ide-v0.1.0-preview+oss.1.151.0` remains published and must not be overwritten |

This docs commit records those IDs and must be verified on its own SHA.

## Preview release close-out

| Field | Value |
|-------|--------|
| Release SHA | `c2e78995fcce6be2fdd0743e3f75df26f18a410f` |
| CI / Overlay | [50507021058](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507021058) / [50507020888](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507020888) **success** |
| Release workflow | [50507295213](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50507295213) **success** |
| Preview URL | https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.1-preview+oss.1.151.0 |
| Signing | `release.json` signed; `verify-update-manifest` OK after re-download; checksums computed after signing |
| Overlay grep | clean |
| Load path | Local AI Manager Load + Runtime catalog-id mapping on Hub `93c59bd` |
| Preserved tags | `ide-v0.1.0-preview+oss.1.151.0` not moved. `ide-v0.2.0-preview+oss.1.151.0` left published; its workflow failed checksum verify and was not overwritten |
| Stable | refused without claimed installers and clean VM smoke |
| Dedicated server | BLOCKED; leaked password unused |

This docs commit records those IDs and must be verified on its own SHA.

## Preview 0.2.2-preview

| Field | Value |
|-------|--------|
| Release SHA | `0cce89e5e5dda5a820c7e60f407430a4b3f95546` |
| CI / Overlay | [50519541969](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50519541969) / [50519541952](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50519541952) **success** |
| Release workflow | [50520007928](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50520007928) **success** |
| Preview URL | https://github.com/Ruvik1001/AI-HUB-IDE/releases/tag/ide-v0.2.2-preview+oss.1.151.0 |
| Signing | `release.json` signed; `verify-update-manifest` OK after re-download; checksums computed after signing |
| Overlay grep | clean |
| Versions | IDE `0.2.2-preview`, extension `0.6.0`, Hub `0.3.1-pilot` |
| Preserved tags | `ide-v0.1.0-preview+oss.1.151.0`, `ide-v0.2.0-preview+oss.1.151.0`, and `ide-v0.2.1-preview+oss.1.151.0` were not moved |
| Stable | refused without claimed installers and clean VM smoke |
| Dedicated server | BLOCKED; leaked password unused |

This docs commit records those IDs and must be verified on its own SHA.
