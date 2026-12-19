# AI-HUB IDE 0.2.0-preview notes

Preview overlay / extension package. Not a Stable desktop distribution.

- IDE product version: `0.2.0-preview`
- Extension: `ai-hub.ai-hub` `0.6.0`
- Code-OSS pin: `1.151.0`
- Hub compatibility: `0.3.0-pilot` on `/api/v1`
- Local Runtime: `0.1.0`

Copilot payload is stripped. Chat/onboarding commands open AI-HUB chat. Overlay CI greps leftover VS Code / Copilot product copy. Local Runtime detect/start and consented model download are available from the IDE. Chat can select a local model; inference stays in Runtime.

Self-signed update/Authenticode/GPG keys may sign preview artifacts. Stable still requires claimed installers and clean VM smoke. Desktop installers are not claimed. Open VSX is not published.

Russian: [RELEASE_NOTES.ru.md](RELEASE_NOTES.ru.md).
