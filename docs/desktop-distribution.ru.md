# Desktop-дистрибуция (feasibility)

Канон: [desktop-distribution.md](desktop-distribution.md).

- Overlay-архив **не** является установкой IDE.
- Заявленные desktop installers: пока **нет** (нужен clean VM smoke).
- Pipeline готов для Windows x64 / Linux x64; macOS и ARM — **unsupported**.
- Windows packaging требует `signtool.exe` из SDK в PATH даже без Authenticode secrets.
- Скачивание `@vscode/ripgrep` требует `GITHUB_TOKEN` или заранее сохранённый zip релиза, иначе GitHub API отвечает 403.
- Без secrets → только `unsigned-preview`.
