# AI Hub Factory (VS Code)

Sidebar continuum chat + PC bridge для [AI Hub Factory](https://github.com).

- **Version:** см. `package.json` (единый источник истины для device metadata)
- **OS:** Windows и Linux (`package.json` `os`); macOS experimental
- **Docs:** [docs/vscode-extension.md](../../docs/vscode-extension.md) · [RU](../../docs/vscode-extension.ru.md)

## Develop

```bash
npm install
npm run compile
npm test
npm run package
```

Токены авторизации хранятся в SecretStorage — никогда в webview.
