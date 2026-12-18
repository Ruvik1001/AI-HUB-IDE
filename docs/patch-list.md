# Core patch list

**Policy:** prefer Extension API. Every core patch must explain why no API alternative exists.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| — | — | — | **None required for Prompt 12 MVP** |

Product branding is applied by **replacing** `product.json` (supported product configuration), not by patching TypeScript UI.

If a future need forces a patch, add a file under `patches/` (`0001-….patch`) and a row here.
