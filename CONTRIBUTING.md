# Contributing (AI-HUB IDE)

Companion Platform: [AI-HUB](https://github.com/Ruvik1001/AI-HUB). Overlay code is MIT; upstream Code-OSS remains MIT — preserve notices.

## Prerequisites

- Windows or Linux (macOS/ARM **not claimed** — see `docs/platform-support.md`)
- Node matching upstream pin in [`UPSTREAM`](UPSTREAM) (currently 24.x for host; extension uses Node 20+ tooling)
- PowerShell or bash for `scripts/*`
- Optional: sibling `../AI-HUB` for contract sync checks

## One-command extension check

```bash
node scripts/check-hub-ide-contract.mjs
cd extensions/ai-hub && npm ci && npm test
```

Or: `./scripts/dev_check.ps1` / `./scripts/dev_check.sh`

Full overlay/Electron builds: [docs/build.md](docs/build.md). Desktop installers are **not** claimed until `desktop_installers.claimed` is non-empty.

## Pull requests

- One focused change; update EN+RU docs when user-facing
- No Microsoft Marketplace URLs, trademarks, or proprietary assets
- Do not commit `.cache/vscode`, secrets, or unsigned “stable” promotions
- Link Issues; security → [SECURITY.md](SECURITY.md)

## Good first issues

Only when a maintainer verified the task ([docs/community/TRIAGE.md](docs/community/TRIAGE.md)). Speculative “port to macOS” without a build plan is **not** a good first issue.

## Policies

| Doc | Purpose |
|-----|---------|
| [MAINTAINERS.md](MAINTAINERS.md) | Ownership |
| [docs/community/SUPPORT.md](docs/community/SUPPORT.md) | No commercial SLA |
| [docs/community/DEPRECATION.md](docs/community/DEPRECATION.md) | API/host deprecation |
| [docs/api-matrix.md](docs/api-matrix.md) | Hub ↔ IDE contract |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Conduct |

Russian: [CONTRIBUTING.ru.md](CONTRIBUTING.ru.md).
