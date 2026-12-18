# Release cadence (IDE)

| Channel | Rule |
|---------|------|
| `preview` / `nightly` | CI artifacts OK when unsigned |
| `stable` | Requires Ed25519 signed manifest + non-empty claimed installers — see Prompt 20 |
| Extension | Independent SemVer in `extensions/ai-hub/package.json` |

Ship IDE without same-day Platform release while `/api/v1` holds ([api-matrix.md](../api-matrix.md)).

Maintainer checklist: [docs/release.md](../release.md). Cosign/notarization **UNVERIFIED** until secrets + evidence.

Russian: [RELEASE_CADENCE.ru.md](RELEASE_CADENCE.ru.md).
