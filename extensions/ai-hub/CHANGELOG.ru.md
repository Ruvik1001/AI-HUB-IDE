# Changelog — ai-hub.ai-hub

## 0.6.0

- Detect/start Local Runtime, команды wait/monitor, opt-in перевод промптов, BYO provider id, computer-use opt-in
- Модель чата `local` отправляет ход в loopback Runtime; inference не выполняется в Extension Host
- Local AI Manager может загрузить установленную catalog-модель в Runtime

## 0.5.4

- Поле `main` указывает на выход TypeScript `./out/src/extension.js`
- В VSIX входят скомпилированные runtime-модули `out/src`; тесты, исходники, lockfile и секреты исключены
- В пакет входят `LICENSE` и `ThirdPartyNotices.txt`
- Упаковщик закреплён как точная версия `@vscode/vsce@3.7.1`; `npm run package` вызывает локальный бинарник
- CI regression gate собирает VSIX из lockfile и проверяет состав архива

## 0.5.3

- Проверка совместимости хоста при старте (`engines.vscode` vs версия редактора)
- Обнаружение дублирующей установки bundled/gallery
- Задокументированы privacy defaults; telemetry остаётся opt-in / off
- Метаданные пакета для Open VSX (license, repository, homepage)

## 0.5.2

- Команда диагностики подключения
- Упаковка IDE overlay в AI-HUB-IDE
