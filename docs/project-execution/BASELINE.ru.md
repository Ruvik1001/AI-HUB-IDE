# Базовая линия — AI-HUB-IDE (промпт 01)

**Русский** | [English](BASELINE.md)

Канонический baseline программы: соседний `AI-HUB/docs/project-execution/BASELINE.md`.

HEAD: `d760f6f6b1e76a6f369519453417dde1d5849976`. Overlay Code-OSS, дерево vscode в git не вендорится.

## Identity

Remote https://github.com/Ruvik1001/AI-HUB-IDE, `main`, дерево чистое на старте аудита, тегов и Releases нет, branch protection нет.

## Pin и branding

Code-OSS `1.151.0` / `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97`. `nameShort` = `AI-HUB IDE`. Gallery Open VSX. `updateUrl` пустой. Telemetry false. Пакета иконок в `branding/` нет.

## CI

CI [50415706741](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50415706741) success. Overlay [50415706621](https://github.com/Ruvik1001/AI-HUB-IDE/actions/runs/50415706621) success. Overlay ≠ desktop installer. `desktop_installers.claimed` = `[]`.

## Локальный baseline

docs_ru OK, contract OK, gallery OK, extension tests 52 passed, update tests 21 passed. Electron smoke NOT RUN. Последний installer: success false (MSB8040).

## Совместимость

IDE extension `0.5.4`. Factory в Hub — `0.5.1`, отдельное дерево. Runtime client есть, lifecycle процесса Runtime в IDE нет.

## artifacts

Каталог `AI-HUB-COMPONENTS/artifacts/` отсутствует.
