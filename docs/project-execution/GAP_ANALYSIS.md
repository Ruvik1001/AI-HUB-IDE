# Gap analysis — AI-HUB-IDE (Prompt 01)

**English** | [Русский](GAP_ANALYSIS.ru.md)

Full program gaps: sibling `AI-HUB/docs/project-execution/GAP_ANALYSIS.md`. IDE-facing subset:

| ID | Pri | Type | Fact |
|----|-----|------|------|
| G-P0-03 | P0 | missing implementation + evidence | No claimed desktop installer; last installer false; `artifacts/` missing |
| G-P1-01 | P1 | defect | IDE 0.5.4 vs Factory 0.5.1 vs CHANGELOG 0.5.3 |
| G-P1-06 | P1 | missing implementation | No icon pack; Runtime lifecycle not in IDE |
| G-P1-07 | P1 | missing implementation | Empty releases, empty `updateUrl`, Open VSX unpublished, no signing evidence |
| G-P1-08 | P1 | missing evidence | No install/update/uninstall smoke PASS |
| G-P2-01 | P2 | docs drift | Commercial report still cites HEAD `b2494fc` |
| G-P2-07 | P2 | missing implementation | No `package.nls.json`; extension README still Factory-oriented |
| G-P3-03 | P3 | platform limit | macOS/ARM unclaimed |
| G-P3-04 | P3 | missing implementation | `product/default-settings.json` not applied by scripts |

Overlay ZIP / overlay CI must not be treated as a desktop installer.
