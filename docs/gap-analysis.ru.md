# Gap analysis: Code-OSS vs потребности AI-HUB IDE

| Capability | Code-OSS 1.151.0 | AI-HUB need | Plan |
|------------|------------------|-------------|---------|
| MIT editor core | Yes | Yes | Fetch закреплённого SHA |
| Microsoft branding / Marketplace | Не в OSS defaults; есть в продукте VS Code | Must avoid | Custom `product.json`; без Marketplace URL |
| Hub chat + PC bridge | No | Yes | Built-in / bundled `extensions/ai-hub` |
| Подключение к AI-HUB API | No | URL + auth + health/compat | Команды расширения + SecretStorage |
| Credentials провайдеров в IDE | N/A | Forbidden в plaintext | Server-side hub secrets; IDE хранит только hub JWT в SecretStorage |
| Auto-update на канал Microsoft | Только VS Code | Own / disabled | Отключить Microsoft update endpoints |
| Copilot default agent в product.json | Есть в upstream product.json; 1.151.0 также кладёт `extensions/copilot` в payload | Не поставлять как dependency | Оставить обязательный stub `defaultChatAgent` без Copilot (onboarding проверяет объект) и удалить `extensions/copilot` из packaged payload |
| Core UI patches | — | Prefer none | Сначала views расширения; patches/ только если нет API |
| Multi-platform installers | Upstream CI | Later | Документировать matrix; заявлять только протестированные hosts |

## Вне scope для Prompt 12

- Форк бэкенда AI-HUB в редактор
- Проприетарные ассеты Microsoft
- Заявления о сборках macOS/Linux без их запуска
