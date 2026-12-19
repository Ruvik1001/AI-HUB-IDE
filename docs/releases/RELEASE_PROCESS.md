# Release process — AI-HUB IDE

**English** | [Русский](RELEASE_PROCESS.ru.md)

IDE product version is `IDE_VERSION` (`0.2.1-preview`). Code-OSS pin `1.151.0` is the host engine, not the IDE version. Extension version is `0.6.0`.

## Gates

1. Tag `ide-v*` or `workflow_dispatch` with `publish=true`. Main pushes do not publish.
2. Exact SHA; CI and Overlay build on that SHA must be `success`.
3. VSIX is built from the lockfile and archive contents are verified.
4. Overlay preview artifacts, SBOM, LICENSE, notices, SHA-256.
5. Existing GitHub Release for the tag is refused. `--clobber` is not used. Published tags are not moved.
6. Stable requires signing secrets, claimed installers, and install/launch/upgrade/uninstall smoke. Those are absent, so Stable is refused.
7. Open VSX publish is skipped without confirmed publisher authorization.

Desktop installers remain unclaimed. Overlay packages are not installers.

See also [docs/release.md](../release.md).
