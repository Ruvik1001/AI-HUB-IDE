# Модель доверия обновлений IDE

Канон: [update-trust.md](update-trust.md).

- TLS ≠ подпись артефакта.
- `stable` без Ed25519 **запрещён**.
- Atomic swap + rollback на `previous/`.
- Ключи: public в git; private только CI/KMS.
