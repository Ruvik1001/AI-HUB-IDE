# Baseline — AI-HUB-IDE (Prompt 01)

**English** | [Русский](BASELINE.ru.md)

Canonical program baseline covering both repositories: sibling `AI-HUB/docs/project-execution/BASELINE.md`.

Audit date: 2026-12-19. This file records IDE-specific facts at HEAD `d760f6f6b1e76a6f369519453417dde1d5849976`.

## Identity

| Field | Value |
|-------|--------|
| Remote | https://github.com/Ruvik1001/AI-HUB-IDE |
| Branch | `main` = `origin/main` |
| HEAD | `d760f6f6b1e76a6f369519453417dde1d5849976` (2026-12-19 03:07:57 +0300) |
| Subject | Add Russian sibling for Local AI Manager progress note. |
| Working tree at audit start | clean |
| Tags / GitHub Releases | none |
| Branch protection | not configured (HTTP 404) |
| Kind | Code-OSS overlay; upstream fetched to `.cache/vscode`; full vscode tree is not vendored |

## Pin and branding

| Item | Value |
|------|--------|
| UPSTREAM_TAG | `1.151.0` |
| UPSTREAM_SHA | `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` |
| Electron target | `43.8.13` |
| Node | `24.22.3` |
| `nameShort` | `AI-HUB IDE` |
| `applicationName` | `aihub-ide` |
| `urlProtocol` | `aihub-ide` |
| Gallery | Open VSX |
| `updateUrl` | empty |
| `enableTelemetry` | false |
| Icons / splash pack | not present under `branding/` (README + DISCLAIMER only) |

## CI on this SHA

| Workflow | Run | Conclusion |
|----------|-----|------------|
| CI | [50415706741](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50415706741) | success (`overlay-docs`, `extension`, `gallery-security`) |
| Overlay build | [50415706621](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50415706621) | success (linux-x64 and windows-x64 overlay smoke) |

`electron-installer.yml` and `release.yml`: no runs listed at audit time.

Overlay packages are **not** desktop installers. `build/platforms.json` → `desktop_installers.claimed` is `[]`.

## Local baseline (this PC, before docs commit)

| Command | Result |
|---------|--------|
| `python scripts/check_docs_ru.py` | `docs_ru_ok` |
| `node scripts/check-hub-ide-contract.mjs` | sibling Hub contract matches |
| `node scripts/check-gallery.mjs` | OK |
| `extensions/ai-hub` `npm test` | 52 passed, 0 skipped |
| `npm run test:update` | 21 passed |

Electron compile/install smoke: **NOT RUN** in this audit. Last recorded installer attempt: `build-metadata/ELECTRON_INSTALLER_STATUS.md` success **false** (MSB8040).

## Extension and Hub compatibility

| Item | Value |
|------|--------|
| IDE extension | `ai-hub` `0.5.4`, publisher `ai-hub`, id `ai-hub.ai-hub` |
| Factory extension (Hub repo) | `ai-hub-factory` `0.5.1` — separate product tree |
| Contract | Hub `0.2.0-pilot`, API `/api/v1`, host recommended `1.151.0` |
| Local Runtime | HTTP client to `127.0.0.1:8741`; IDE does not install or spawn the Runtime process |

## Artifacts on this PC

`D:\Project\AI-HUB-COMPONENTS\artifacts\` does not exist. No VSIX or IDE installer for the commercial handoff.
