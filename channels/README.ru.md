# Update channels

| Channel | Guarantees | Signing |
|---------|------------|---------|
| `stable` | Только заявленные платформы; без silent promotion канала; anti-downgrade; проверка API matrix | **Обязательна** (подпись манифеста Ed25519) |
| `preview` | Может включать непроверенную упаковку; при подписи всё равно проверка целостности; может быть помечен `unsigned-preview` | Предпочтительно; unsigned допускается только с явным `unsigned: true` |
| `nightly` | Best-effort; без SLA; может ломаться | Опционально |

## Rules

1. Клиент на `preview` или `nightly` **не должен** устанавливать пакет `stable`, пока пользователь явно не переключит канал (без silent promote).
2. Downgrade / replay более старой `version` или повторно использованного `releaseId` отклоняется, если enterprise policy не задаёт `adminOverride: true`.
3. SHA-256 пакета в манифесте должен совпадать с загруженным артефактом до установки.
4. Обновления галереи расширений остаются Open VSX / allowlist — см. `docs/extensions.md`.

## Keys

- Публичный ключ проверки: `channels/update-public-key.pem` (в репозитории).
- Приватный ключ подписи: секрет GitHub Actions `UPDATE_SIGNING_KEY_PEM` (никогда не коммитить).
- Без приватного ключа release workflow может выпускать только артефакты **`unsigned-preview`** и должен выставлять `"unsigned": true`.
