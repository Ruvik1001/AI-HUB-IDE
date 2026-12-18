# Commercial acceptance report — IDE (Prompt 23 companion)

Canonical Hub report: sibling `AI-HUB/docs/releases/COMMERCIAL_ACCEPTANCE_REPORT.md`.

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 / 2026-12-19 |
| IDE HEAD (committed) | `b2494fcb705dc02a7a1ba33a8b2f1aa479f5d8d3` |
| Working tree | **Dirty** |
| Extension | `0.5.4` |
| UPSTREAM | `1.151.0` / `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97` |
| Electron | 43.8.13 target; installer success **false** |
| `desktop_installers.claimed` | **`[]`** |

## Status (separate from Hub)

| Target | Status |
|--------|--------|
| **`READY FOR IDE STABLE DISTRIBUTION`** | **`NOT READY`** |
| Overlay / extension preview with Hub limited beta | Allowed as **preview** only |

**Hard No-Go for Stable:** unsigned empty claimed set; Electron MSB8040 on audited Windows host; no clean VM install/upgrade/uninstall; no notarization/Authenticode evidence; Open VSX publish not completed.

## Fresh gates (this session)

| Gate | Result |
|------|--------|
| Contract check vs Hub | **PASS** |
| Extension `npm test` | **PASS** (39) |
| Update/signing unit tests | **PASS** (21) |
| Electron installer build | **FAIL** / prior evidence MSB8040 |
| Installer smoke / signature / live updater | **NOT RUN** |
| Hub↔IDE live E2E | **NOT RUN** |

## Residual (IDE-owned)

| ID | Sev | Item |
|----|-----|------|
| G-12 | P1 | Electron branded binary blocked |
| G-13 | P1 | Stable signing / notarization / Open VSX |
| G-18 | P3 | macOS/ARM not claimed |

Russian: [COMMERCIAL_ACCEPTANCE_REPORT.ru.md](COMMERCIAL_ACCEPTANCE_REPORT.ru.md).
