# Privacy & telemetry — AI-HUB IDE

## Product disclosure

AI-HUB IDE собран из **Code - OSS** (MIT). Это **не** Microsoft Visual Studio Code и не использует Visual Studio Marketplace.

Телеметрия продукта оболочки по умолчанию: **выключена** (`enableTelemetry: false` в `product.json`). URL обновлений / Marketplace Microsoft пусты или заменены на Open VSX.

## Extension (`ai-hub.ai-hub`)

| Data | Default | Control |
|------|---------|---------|
| Hub JWT access/refresh | Хранится только в **SecretStorage** | Команды Login / Logout |
| Ключи API провайдеров | **Никогда** в IDE — остаются на сервере AI-HUB | Hub admin |
| Chat prompts / исходный код | Отправляются только на настроенный `aihub.apiUrl` при чате | Действие пользователя |
| Extension product telemetry | **Off** (`aihub.enableExtensionTelemetry` по умолчанию `false`) | Settings |
| Connection diagnostics | Локальный Output channel; probes только `/livez` `/readyz` | Command |

### Opt-in / opt-out

- **Opt-in:** выставляйте `aihub.enableExtensionTelemetry` в `true` только если будущий релиз задокументирует явный sink (сейчас нет — настройка зарезервирована и не должна молча загружать данные).
- **Opt-out:** оставляйте telemetry false; используйте Logout для очистки токенов; сбросьте workspace trust / удалите расширение.

### По умолчанию никогда не логируется

Prompts, тела исходных файлов, секреты, токены, SSH keys, содержимое `.env` — outbound sanitizers расширения удаляют token-like поля из сообщений webview (см. unit tests).

## Admin controls

| Setting / lever | Effect |
|-----------------|--------|
| `extensions.autoUpdate` | Контроль пользователя/админа обновлений расширений из галереи |
| `extensions.autoCheckUpdates` | Только проверка vs установка |
| `product.json` `extensionsGallery` | Источник галереи (Open VSX или private Open VSX) |
| Network policy | Блокировать `marketplace.visualstudio.com` на egress |

Enterprise-админам следует закрепить галерею на private Open VSX и отключить DNS Marketplace.
