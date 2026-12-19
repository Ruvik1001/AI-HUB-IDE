# Операторский процесс подписи

Канон: [operator-signing.md](operator-signing.md).

- Пока нет CA Authenticode, допустимы самоподписанные Ed25519 / Authenticode / GPG. Помечать релиз `self-signed`. SmartScreen всё равно предупредит.
- Приватные ключи не коммитить и не присылать в чат.
- Stable только с `UPDATE_SIGNING_KEY_PEM`, claimed installer и smoke.
- `promote-stable.mjs` отказывает unsigned.
- Компрометация ключа → ротация по `update-trust.md`.
