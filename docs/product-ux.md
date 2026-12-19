# IDE product UX (developer workplace)

Extension-only (no Code-OSS core patches). Source: `extensions/ai-hub`.

## First-run

Command **AI Hub: Setup Wizard** — URL → TLS/reachability → sign-in (password or import tokens into SecretStorage) → capabilities → workspace attach. Offered automatically when not signed in.

## Daily surfaces

| Surface | How |
|---------|-----|
| Chat | Activity bar webview — Markdown, code highlight, tables, copy, attachments, mode/model/agent, stop/retry. Model `local` calls loopback Runtime; Extension Host never loads weights |
| Context / cost | Explicit context bar + usage/cost footer from Hub |
| Agent timeline | Plan / tools / approvals / errors / summary from `tool_trace` |
| Diff-first edits | Pending edits UI — accept/reject file or hunk; no silent apply |
| Inline actions | Editor context submenu — explain, refactor, tests, review, fix diagnostics, docs |
| Skills & MCP | Tree view — read-only grants/skills; no arbitrary MCP server config from IDE |
| Diagnostics | **AI Hub: Connection Diagnostics** + Output channel |
| Local AI Manager | **AI Hub: Local AI Manager** — Runtime dashboard, recommendations, install (loopback only; no Extension Host inference) |

## Quality

- CSP nonce, `localResourceRoots`, strict inbound message schema, outbound secret scrubbing
- VS Code theme tokens, keyboard nav, `aria-*`, high contrast, reduced motion
- Provider keys never in settings — Hub credentials in SecretStorage only

## Testing honesty

| Layer | Status |
|-------|--------|
| Unit / contract (`npm test`) | Required green |
| WebView host message schema | Covered |
| Live Hub integration | Opt-in / **NOT RUN** in public CI without server |
| Screenshot / Electron smoke | After installers claimed (Prompt 18) |
