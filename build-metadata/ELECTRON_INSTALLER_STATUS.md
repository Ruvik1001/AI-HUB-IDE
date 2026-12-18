# Electron installer status

- when: 2026-12-18T22:19:19Z
- platform: windows-x64 (local attempt)
- success: **false**
- reason: `pnpm install --frozen-lockfile` failed — `@vscode/deviceid@0.1.5` native build **MSB8040** (Spectre-mitigated libraries missing on this VS install)
- node: v24.22.3 (portable under `.cache/node-v24.22.3-win-x64`)
- electron_headers: v43.8.13 fetched OK during preinstall
- log: `build-metadata/pnpm-install.log`
- linux-x64 installer: **NOT RUN** on this Windows host
- clean VM smoke: **NOT RUN**
- claim: **none** (`desktop_installers.claimed` empty)

Next: run `.github/workflows/electron-installer.yml` on GitHub-hosted runners (typically include Spectre libs) or install VS “Spectre-mitigated libs” locally, then complete `scripts/smoke-installer-checklist.md`.
