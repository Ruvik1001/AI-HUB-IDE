# AI-HUB IDE 0.2.4-preview notes

Preview overlay / extension package. Not a Stable desktop distribution.

- IDE product version: `0.2.4-preview`
- Extension: `ai-hub.ai-hub` `0.6.0`
- Code-OSS pin: `1.151.0`
- Hub compatibility: `0.3.2-pilot` on `/api/v1`
- Local Runtime: `0.1.0`

Built-in Copilot/Chat chrome is disabled. Chat/onboarding commands open AI-HUB chat. Overlay CI greps leftover VS Code / Copilot product copy. Prompt translation uses the authenticated Local Runtime client. Local Runtime detect/start and consented model download are available from the IDE. Chat can select a local model; inference stays in Runtime.

Preview assets include `aihub-ide-setup.exe`, `aihub-ide-setup.deb`, and source archives `aihub-ide-source.tar.gz` / `aihub-ide-source.zip`. Those installers remain unsigned preview and unclaimed until clean VM smoke.

Self-signed update/Authenticode/GPG keys may sign preview artifacts. Checksums are recorded after manifest signing. Earlier tags `ide-v0.1.0-preview+oss.1.151.0`, `ide-v0.2.0-preview+oss.1.151.0`, `ide-v0.2.1-preview+oss.1.151.0`, and `ide-v0.2.2-preview+oss.1.151.0` stay published and must not be overwritten. Stable still requires claimed installers and clean VM smoke. Desktop installers are not claimed. Open VSX is not published.

Russian: [RELEASE_NOTES.ru.md](RELEASE_NOTES.ru.md).

Linux packaging uses Ubuntu 22.04 for Debian dependency compatibility. The Debian installer ships the desktop application and its launcher. The upstream Remote Tunnels CLI is unavailable in this package.
