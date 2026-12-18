# PROGRESS — Prompt 19 (IDE product UX / developer workflow)

| Field | Value |
|-------|--------|
| Date (UTC) | 2026-12-18 |
| Prompt | user PROMPT 19 |
| Repo | **AI-HUB-IDE** (`extensions/ai-hub`) |
| Status | **DONE_WITH_LIMITATIONS** |
| Extension version | **0.5.4** |
| Live Hub E2E / Electron smoke | **NOT RUN** |
| Core patches | **0** |
| Push | not performed |

## Scope

Make AI-HUB IDE a daily developer workplace via Extension APIs: wizard, chat/timeline/diff, inline actions, skills/MCP visibility, a11y/CSP — without calling incomplete flows PASS.

## Implemented

- **Setup Wizard** (`setupWizard.ts`) — URL, TLS/reachability, auth, capabilities, workspace
- **Chat** — context bar, cost bar, agent **timeline** from `tool_trace`, explicit selection context, cancel/retry diagnostics
- **Inline actions** — editor submenu (explain/refactor/tests/review/fix/docs) with user-visible context
- **Diff-first** — existing pending-edit accept/reject (unchanged contract; surfaced in UX copy)
- **Skills & MCP** TreeView — read-only Hub grants; no IDE-side MCP server config
- Docs: `docs/product-ux.md` (+ ru)
- Tests: wizard / inline / timeline pure suites

## Tests

| Command | Result |
|---------|--------|
| `npm test` in `extensions/ai-hub` | run after compile |
| Live Hub connect → agent → approve diff | **NOT RUN** |
| Screenshot / Electron post-installer | **NOT RUN** (installers unclaimed) |

## Acceptance residual

A developer **can** connect/select/ask/review diffs/cancel via extension commands when Hub is reachable. End-to-end proof on a real Hub + Electron install remains **NOT RUN**.
