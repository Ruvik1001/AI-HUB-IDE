# ADR-002: Open VSX as the only extension gallery

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

Microsoft FAQ states Visual Studio Marketplace is for the Visual Studio family only; alternative Code - OSS products must not access it. AI-HUB IDE needs a lawful gallery.

## Decision

Use **Open VSX** (`https://open-vsx.org`) URLs in `product.json` `extensionsGallery`, matching the Eclipse Open VSX adapter documented for VS Code-compatible editors. Bundle only allowlisted first-party `ai-hub.ai-hub`. Do not preinstall popular Marketplace extensions.

## Alternatives

| Option | Outcome |
|--------|---------|
| Visual Studio Marketplace | **Rejected** — ToS / FAQ forbid for forks |
| No gallery | Possible but poor UX; deferred as org lockdown mode via empty override |
| Self-hosted Open VSX | Allowed as future overlay pointing same keys at private host |

## Consequences

- Extension availability differs from stock VS Code.
- Publishing AI-HUB extension requires Open VSX publisher onboarding.
- CI must fail if Marketplace URLs reappear in product.json.

## Revisit triggers

- Eclipse changes Open VSX API URLs
- Org mandates air-gapped private registry only
