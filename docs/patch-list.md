# Core patch list

**Policy:** prefer Extension API. Every core patch must explain why no API alternative exists.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| — | — | — | **None required for Prompt 12 MVP** |

Product branding is applied by **merging** overlay `product/product.json` onto the pinned upstream Code-OSS `product.json` (supported product configuration), not by patching TypeScript UI. Packaging fields such as `builtInExtensions` stay from upstream. The merged file omits `quality` so OSS packaging skips AppX metadata and Node compile-cache generation. Code-OSS 1.151.0 onboarding requires `defaultChatAgent`; the merge writes a non-Copilot stub and packaging strips `extensions/copilot` from the payload. Some upstream welcome/onboarding strings still say VS Code / Copilot because those labels live in TypeScript, not `product.json`.

If a future need forces a patch, add a file under `patches/` (`0001-….patch`) and a row here.
