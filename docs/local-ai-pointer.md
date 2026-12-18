# Local AI Platform (design pointer)

Canonical architecture lives in the Platform repo:

`AI-HUB/docs/architecture/local-ai/`

**IDE implications:**

- Local AI Manager UI ships in `extensions/ai-hub` (command **AI Hub: Local AI Manager**).  
- **Inference must not run in the Extension Host** — separate Local Inference Runtime process (loopback `http://127.0.0.1:8741`).  
- Existing Hub bridge (`bridge.ts` / `local_*` tools) remains FS/shell only — not LLM.  
- Recommendations use live `/v1/hardware/snapshot` — not a one-shot static profile.  
- Desktop installer packaging of Runtime is blocked until Electron claimed installers exist (G-12).

Russian: [local-ai-pointer.ru.md](local-ai-pointer.ru.md).
