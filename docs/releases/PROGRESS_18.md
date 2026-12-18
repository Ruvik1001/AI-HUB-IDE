# PROGRESS — Prompt 18 (Desktop distribution / installers)

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Prompt | user PROMPT 18 |
| Repo | **AI-HUB-IDE only** |
| Status | **DONE_WITH_LIMITATIONS** |
| Desktop installers claimed | **none** (explicit empty matrix) |
| Clean VM smoke | **NOT RUN** |
| Local Electron `pnpm install` | **FAIL** (MSB8040 Spectre libs) |
| OS signing secrets | **absent** → unsigned-preview only |
| Push | not performed |

## Scope

Move from overlay prototype to real desktop installer engineering without calling overlay a full IDE install; narrow claims to evidence.

## Findings

| Item | Result |
|------|--------|
| Feasibility | Win/Linux **x64** pipeline feasible on GH runners; macOS/ARM **unsupported** |
| Overlay vs installer | Separated in `platforms.json`, README, install guide |
| Local full tree install | Blocked: `@vscode/deviceid` Spectre MSVC libs |
| Signing | Scripts + secret names documented; no keys → preview label |

## Implemented

- `docs/desktop-distribution.md` (+ ru), `docs/install-guide.md` (+ ru)
- `scripts/build-electron-installer.ps1` / `.sh`, Authenticode + Linux GPG helpers
- `.github/workflows/electron-installer.yml` (360m, win+linux x64, preview/nightly only)
- `platforms.json` restructure: `overlay_packages` vs `desktop_installers.claimed=[]`
- Smoke checklist, `RELEASE_TEST_REPORT_TEMPLATE` + `RELEASE_TEST_REPORT_18.md`
- Metadata `artifactKind` / disclaimer; release/assemble wording

## Tests

| Check | Result |
|-------|--------|
| Overlay path (Prompt 17) | Still the verified packaging path |
| Electron installer local | **FAIL** at pnpm native build |
| electron-installer workflow on GitHub | **NOT RUN** |
| Clean VM matrix | **NOT RUN** |

## Acceptance residual

Acceptance required installable Win+Linux x64 with VM smoke **or** an explicitly narrowed matrix. This cut chooses **narrowed: zero claimed desktop installers**, with pipeline ready for GH runners after Spectre-capable toolchains succeed.
