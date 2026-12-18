# AI-HUB IDE

**Code - OSS downstream** for the [AI-HUB](https://github.com/Ruvik1001/AI-HUB) Platform.

This repository is an **overlay**: product branding, sync/build scripts, documentation, and the first-party **AI-HUB** extension. It does **not** vendor the full `microsoft/vscode` tree in git. Upstream is fetched at build time to `.cache/vscode` at the SHA pinned in [`UPSTREAM`](UPSTREAM).

**Local layout:** lives as a sibling of the platform repo under `AI-HUB-COMPONENTS/`:

```text
AI-HUB-COMPONENTS/
├── AI-HUB/          # platform monorepo
└── AI-HUB-IDE/      # this repository (Code-OSS downstream overlay)
```


## Remotes

| Remote | URL |
|--------|-----|
| `origin` | https://github.com/Ruvik1001/AI-HUB-IDE.git |
| `upstream` | https://github.com/microsoft/vscode.git |

## Non-goals

- No Microsoft VS Code branding, Marketplace, or proprietary binaries
- No forking AI-HUB backend business logic into the editor
- No claimed platform support without a real build + smoke test

## Quick start (developers)

1. Read [`docs/adr/ADR-001-downstream-strategy.md`](docs/adr/ADR-001-downstream-strategy.md)
2. Pin in [`UPSTREAM`](UPSTREAM) (currently Code - OSS **1.107.1**)
3. Follow [`docs/build.md`](docs/build.md)

```powershell
.\scripts\fetch-upstream.ps1
.\scripts\apply-product.ps1
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```

## Docs

| Doc | Purpose |
|-----|---------|
| [docs/upstream-baseline.md](docs/upstream-baseline.md) | Feasibility pin |
| [docs/gap-analysis.md](docs/gap-analysis.md) | OSS vs product gaps |
| [docs/upstream-sync.md](docs/upstream-sync.md) | Upstream cadence + security sync |
| [docs/build.md](docs/build.md) | Build instructions |
| [docs/platform-support.md](docs/platform-support.md) | Claimed OS/arch only |
| [docs/release.md](docs/release.md) | Channels, signing, SBOM, updates |
| [docs/api-matrix.md](docs/api-matrix.md) | IDE ↔ Platform compatibility |
| [docs/extensions.md](docs/extensions.md) | Open VSX gallery + allowlist |
| [docs/privacy.md](docs/privacy.md) | Telemetry / SecretStorage policy |
| [docs/policy/oss-vs-marketplace.md](docs/policy/oss-vs-marketplace.md) | Microsoft FAQ distinctions |
| [docs/licensing.md](docs/licensing.md) | License + open questions |
| [docs/patch-list.md](docs/patch-list.md) | Core patches (none for MVP) |
| [docs/smoke-test.md](docs/smoke-test.md) | Smoke checklist |
| [docs/releases/RC_POINTER.md](docs/releases/RC_POINTER.md) | Platform+IDE RC report pointer |

**Gallery:** Open VSX only — never Visual Studio Marketplace.

## Extension

Sources: [`extensions/ai-hub`](extensions/ai-hub). Connects to AI-HUB Platform via public Extension APIs; JWT in **SecretStorage**; provider keys stay on the server.

## License

MIT for overlay code. Upstream Code - OSS remains MIT — preserve notices on every release.
