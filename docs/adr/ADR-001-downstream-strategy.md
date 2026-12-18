# ADR-001: Code-OSS downstream strategy for AI-HUB IDE

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

AI-HUB needs a branded desktop IDE that connects to the self-hosted AI-HUB Platform API. Shipping a full Code-OSS tree inside the backend monorepo would couple release cadences and risk Microsoft Marketplace / branding misuse. `01_REPOSITORIES_AND_SUBSYSTEMS.md` already recommends a separate `ai-hub-ide` repository.

## Decision

1. **Overlay downstream (not nested tree in git):** This repository stores product overlay, patches, scripts, docs, and the AI-HUB extension. Upstream Code-OSS is fetched at build time to `.cache/vscode` (gitignored) at the pinned `UPSTREAM` SHA.
2. **Remotes:** `upstream` → `microsoft/vscode`; `origin` → `Ruvik1001/AI-HUB-IDE`.
3. **Branch model:**
   - `main` — overlay + docs + extension (always buildable against pinned SHA)
   - `upstream/<tag>` — optional local tracking branch when developers fetch full history
   - Release tags: `ide-vX.Y.Z+oss.<upstream-tag>`
4. **Extension packaging:** First-party extension under `extensions/ai-hub`, built as VSIX and/or copied into Code-OSS `extensions/` as a built-in at image/build time. Prefer Extension API; no core UI patches unless documented in `patches/`.
5. **Gallery:** Open VSX **or** private/self-hosted gallery later. **Do not** use Microsoft Visual Studio Marketplace services or proprietary assets.
6. **Updates:** Manual sync to newer upstream tags via `scripts/sync-upstream.*`; each IDE release records SHA in `UPSTREAM` + `build-metadata/`.

## Alternatives

| Option | Why rejected / deferred |
|--------|-------------------------|
| Full git fork pushing entire vscode history to origin | Huge clone/push; harder for contributors who only need overlay |
| Nested `vendor/vscode` committed in-repo | Violates “no nested full copy”; bloats backend adjacency |
| Electron shell wrapping web UI only | Loses Code-OSS extension ecosystem / editor fidelity |
| Rely only on Marketplace VS Code + extension | Uses Microsoft product/Marketplace; not our distribution |

## Consequences

- Builds require network fetch of upstream (or pre-seeded cache).
- Patch conflicts must be resolved on every upstream bump.
- Legal review still required for trademarks/icons (see `docs/licensing.md`).

## Security impact

- No provider API keys in IDE plaintext; SecretStorage + server-side hub secrets.
- Telemetry default off for AI-HUB product overlay.

## Revisit triggers

- Need for long-lived fork with many core patches
- Official Open VSX publication pipeline
- Multi-platform signed installers
