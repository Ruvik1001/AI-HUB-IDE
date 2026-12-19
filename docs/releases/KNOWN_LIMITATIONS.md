# Known limitations — AI-HUB IDE

- Desktop installers are not claimed (`desktop_installers.claimed = []`).
- Overlay packages are not a Windows/Linux installer.
- Builds are unsigned-preview without signing secrets.
- Open VSX is not published.
- macOS / ARM are not claimed.
- Stable channel is refused without signature, claimed installers, and smoke.
- About still lists `@github/copilot` and `@microsoft/copilot-sdk` even after the packaged Copilot extension folder is stripped.
- Onboarding, welcome, and chat still show upstream VS Code / GitHub Copilot copy.
- CLI `--install-extension` of `ai-hub.ai-hub` into the rebuilt IDE fails while product `quality` is unset, because the bundled extension is treated as built-in.
- Silent upgrade inside a Cursor workspace can fail if the editor locks `node_modules.asar`.

Russian: [KNOWN_LIMITATIONS.ru.md](KNOWN_LIMITATIONS.ru.md).
