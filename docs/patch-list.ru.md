# Core patch list

**Policy:** предпочитать Extension API. Каждый core-патч должен объяснять, почему нет альтернативы через API.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| — | — | — | **None required for Prompt 12 MVP** |

Брендинг продукта применяется **слиянием** overlay `product/product.json` с pin upstream Code-OSS `product.json` (поддерживаемая product configuration), а не патчами TypeScript UI. Поля упаковки вроде `builtInExtensions` остаются из upstream. Слитый файл не задаёт `quality`, чтобы OSS-упаковка пропускала AppX metadata и генерацию Node compile-cache.

Если будущая потребность потребует патч, добавьте файл в `patches/` (`0001-….patch`) и строку здесь.
