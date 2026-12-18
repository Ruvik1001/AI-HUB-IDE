# Core patch list

**Policy:** предпочитать Extension API. Каждый core-патч должен объяснять, почему нет альтернативы через API.

| ID | File(s) | Why no Extension API | Status |
|----|---------|----------------------|--------|
| — | — | — | **None required for Prompt 12 MVP** |

Брендинг продукта применяется **заменой** `product.json` (поддерживаемая product configuration), а не патчами TypeScript UI.

Если будущая потребность потребует патч, добавьте файл в `patches/` (`0001-….patch`) и строку здесь.
