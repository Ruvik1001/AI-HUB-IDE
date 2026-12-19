# Repository map — AI-HUB-IDE (Prompt 01)

**English** | [Русский](REPOSITORY_MAP.ru.md)

Canonical combined map: sibling `AI-HUB/docs/project-execution/REPOSITORY_MAP.md`.

## What this repo is

AI-HUB-IDE is a **downstream overlay**: branding, scripts, first-party extension, channel metadata, and installer **pipelines**. It is not a full `microsoft/vscode` fork in git.

Top-level: `UPSTREAM`, `product/`, `branding/`, `patches/`, `extensions/ai-hub/`, `channels/`, `build/`, `build-metadata/`, `scripts/`, `docs/`, `licenses/`.

## Processes and artifacts

| Unit | What it produces | Claimed? |
|------|------------------|----------|
| Overlay CI | product.json + extension staging metadata | overlay CI verified for linux-x64 and windows-x64; **not** a user IDE install |
| Electron installer workflow | intended `.exe` / linux packages | pipeline present; `claimed` empty; last local attempt failed |
| `extensions/ai-hub` | first-party extension / VSIX script | source 0.5.4; VSIX not in `artifacts/` |
| Update libraries | signed manifest unit tests | live Electron updater loop not evidenced |
| Local Runtime | **not in this repo**; Hub `apps/local-runtime` | IDE only consumes HTTP |

## Upstream updates

Weekly `upstream-sync.yml` is report-only. Manual bump uses `scripts/write-upstream-pin.mjs`, `fetch-upstream.*`, `apply-product.*`. ADR-001 mentions `scripts/sync-upstream.*`; those filenames are not in the tree.

## Import / product boundary

The IDE must not fork Hub business logic. Compatibility SoT is `docs/contracts/HUB_IDE_CONTRACT.json`, mirrored in AI-HUB.
