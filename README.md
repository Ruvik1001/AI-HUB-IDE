# AI-HUB IDE

**Code - OSS downstream** for the [AI-HUB](https://github.com/Ruvik1001/AI-HUB) Platform.

This repository is a **Code-OSS downstream**: product branding, sync/build scripts, documentation, the first-party **AI-HUB** extension, and **Electron installer pipelines**. It does **not** vendor the full `microsoft/vscode` tree in git. Upstream is fetched at build time to `.cache/vscode` at the SHA pinned in [`UPSTREAM`](UPSTREAM).

**Overlay CI packages are not desktop IDE installers.** User installs require Electron artifacts from `scripts/build-electron-installer.*` / the `electron-installer` workflow, and a platform must appear in `desktop_installers.claimed` before marketing. See [`docs/install-guide.md`](docs/install-guide.md).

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

## Who it is for

- Contributors building a **Code-OSS downstream** wired to AI-HUB Platform  
- Operators evaluating a **pilot** IDE — not a Microsoft VS Code substitute with Marketplace  

**Not** affiliated with Microsoft. No commercial support/SLA ([docs/community/SUPPORT.md](docs/community/SUPPORT.md)).

## Non-goals

- No Microsoft VS Code branding, Marketplace, or proprietary binaries
- No forking AI-HUB backend business logic into the editor
- No claimed platform support without a real build + smoke test

## Quick start (developers)

1. Read [`docs/adr/ADR-001-downstream-strategy.md`](docs/adr/ADR-001-downstream-strategy.md)
2. Pin in [`UPSTREAM`](UPSTREAM) (currently Code - OSS **1.151.0**)
3. Extension-only check (no full Electron):

```powershell
.\scripts\dev_check.ps1
# or: node scripts/check-hub-ide-contract.mjs; cd extensions/ai-hub; npm test
```

4. Full overlay build: [`docs/build.md`](docs/build.md)

```powershell
.\scripts\fetch-upstream.ps1
.\scripts\apply-product.ps1
.\scripts\bundle-extension.ps1
.\scripts\build-dev.ps1
```

**Screenshots from current desktop build:** **NOT RUN** (claimed installers empty). Do not invent UI captures.

## Docs

| Doc | Purpose |
|-----|---------|
| [docs/upstream-baseline.md](docs/upstream-baseline.md) | Feasibility pin |
| [docs/gap-analysis.md](docs/gap-analysis.md) | OSS vs product gaps |
| [docs/upstream-sync.md](docs/upstream-sync.md) | Upstream cadence + security sync |
| [docs/build.md](docs/build.md) | Build instructions |
| [docs/platform-support.md](docs/platform-support.md) | Claimed OS/arch only |
| [docs/desktop-distribution.md](docs/desktop-distribution.md) | Installer matrix / signing |
| [docs/install-guide.md](docs/install-guide.md) | End-user install (when claimed) |
| [docs/product-ux.md](docs/product-ux.md) | Extension workplace UX |
| [docs/release.md](docs/release.md) | Channels, signing, SBOM, updates |
| [docs/update-trust.md](docs/update-trust.md) | Update signatures, rollback, key rotation |
| [docs/api-matrix.md](docs/api-matrix.md) | IDE ↔ Platform compatibility |
| [docs/extensions.md](docs/extensions.md) | Open VSX gallery + allowlist |
| [docs/privacy.md](docs/privacy.md) | Telemetry / SecretStorage policy |
| [docs/policy/oss-vs-marketplace.md](docs/policy/oss-vs-marketplace.md) | Microsoft FAQ distinctions |
| [docs/licensing.md](docs/licensing.md) | License + open questions |
| [docs/patch-list.md](docs/patch-list.md) | Core patches (none for MVP) |
| [docs/smoke-test.md](docs/smoke-test.md) | Smoke checklist |
| [docs/releases/RC_POINTER.md](docs/releases/RC_POINTER.md) | Platform+IDE RC report pointer |
| [docs/community/OSS_READINESS.md](docs/community/OSS_READINESS.md) | Community / legal readiness |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [MAINTAINERS.md](MAINTAINERS.md) | Ownership map |
| [CHANGELOG.md](CHANGELOG.md) | Overlay changelog |
| [SECURITY.md](SECURITY.md) | Vulnerability disclosure |

**Gallery:** Open VSX only — never Visual Studio Marketplace.

## Extension

Sources: [`extensions/ai-hub`](extensions/ai-hub). Connects to AI-HUB Platform via public Extension APIs; JWT in **SecretStorage**; provider keys stay on the server. Honest Hub feature matrix lives on Platform [`docs/features.md`](https://github.com/Ruvik1001/AI-HUB/blob/main/docs/features.md).

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [docs/community/](docs/community/)

## License

MIT for overlay code. Upstream Code - OSS remains MIT — preserve notices on every release. See [docs/licensing.md](docs/licensing.md) and `ThirdPartyNotices.txt`.
