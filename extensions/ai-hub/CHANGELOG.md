# Changelog — ai-hub.ai-hub

## 0.6.0

- Local Runtime detect/start, wait/monitor task commands, opt-in prompt translation, BYO provider id, computer-use opt-in
- Chat model `local` sends the turn to loopback Runtime; inference is not executed in Extension Host
- Local AI Manager can load an installed catalog model into Runtime

## 0.5.4

- Manifest `main` points at the TypeScript output path `./out/src/extension.js`
- VSIX packaging includes compiled `out/src` runtime modules and excludes tests, sources, lockfile, and secrets
- Package includes `LICENSE` and `ThirdPartyNotices.txt`
- Packager pinned to exact `@vscode/vsce@3.7.1`; `npm run package` uses the local binary
- CI regression gate builds the VSIX from the lockfile and inspects archive contents

## 0.5.3

- Startup host compatibility check (`engines.vscode` vs editor version)
- Duplicate bundled/gallery install detection
- Privacy defaults documented; telemetry remains opt-in / off
- Package metadata for Open VSX (license, repository, homepage)

## 0.5.2

- Connection diagnostics command
- IDE overlay packaging under AI-HUB-IDE
