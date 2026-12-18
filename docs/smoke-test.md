# Smoke test checklist

Environment: developer Code-OSS build from pinned SHA + AI-HUB product overlay + `ai-hub` extension.

1. [ ] Application launches (window title / about shows **AI-HUB IDE** / Code-OSS-derived name from `product.json`, not “Visual Studio Code”).
2. [ ] Activity bar shows **AI Hub** view container.
3. [ ] Command Palette: `AI Hub: Connection Diagnostics` runs.
4. [ ] With test API up (`GET /readyz` 200): diagnostics report **reachable** + version/compat fields.
5. [ ] Login via `AI Hub: Login` stores tokens in SecretStorage (settings `aihub.token` remains empty).
6. [ ] Chat webview opens.
7. [ ] No Marketplace prompts; extension gallery not Microsoft Marketplace.

Record results in `build-metadata/SMOKE_RESULT.md`.
