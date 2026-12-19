# Core patch list

**Policy:** prefer Extension API. Every core patch must explain why no API alternative exists.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| — | — | — | **None required for Prompt 12 MVP** |

Product branding is applied by **merging** overlay `product/product.json` onto the pinned upstream Code-OSS `product.json` (supported product configuration), not by patching TypeScript UI. Packaging fields such as `builtInExtensions` stay from upstream. The merged file must not claim `quality: stable` or `quality: insider` without AppX context-menu metadata.

If a future need forces a patch, add a file under `patches/` (`0001-….patch`) and a row here.
