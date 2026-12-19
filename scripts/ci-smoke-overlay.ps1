# Clean-CI smoke for claimed windows-x64 overlay package (not Electron GUI).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Test-Path UPSTREAM)) { throw "UPSTREAM missing" }
if (-not (Test-Path product/product.json)) { throw "product.json missing" }

node scripts/check-gallery.mjs
node scripts/compare-patch-surface.mjs
node scripts/verify-update-manifest.mjs

& "$Root\scripts\fetch-upstream.ps1"
& "$Root\scripts\apply-product.ps1"

Push-Location extensions\ai-hub
npm ci
npm run typecheck
npm test
npm run compile
Pop-Location

& "$Root\scripts\bundle-extension.ps1"
if (-not (Test-Path .cache\vscode\extensions\ai-hub\package.json)) { throw "bundle missing" }
$prod = Get-Content .cache\vscode\product.json -Raw
if ($prod -notmatch "AI-HUB IDE") { throw "branding missing" }
if ($prod -match "marketplace\.visualstudio\.com") { throw "Marketplace URL leaked" }
if ($prod -match '"quality"\s*:') { throw "merged product.json must omit quality" }
if ($prod -match 'GitHub\.copilot') { throw "merged product.json still has GitHub Copilot product hooks" }
node -e "const p=require('./.cache/vscode/product.json'); if(!Array.isArray(p.builtInExtensions)||p.builtInExtensions.length===0) process.exit(1); if(!p.defaultChatAgent||p.defaultChatAgent.extensionId!=='aihub.disabled-chat-agent') process.exit(1); if(!p.configurationDefaults||p.configurationDefaults['chat.disableAIFeatures']!==true) process.exit(1);"
if ($LASTEXITCODE -ne 0) { throw "merged product.json missing upstream builtInExtensions or required defaultChatAgent stub" }
node scripts/grep-packaged-ui.mjs .cache/vscode
if ($LASTEXITCODE -ne 0) { throw "packaged UI still contains leftover product strings" }

node scripts/generate-extension-sbom.mjs
New-Item -ItemType Directory -Force -Path dist-artifacts\_staging | Out-Null
Copy-Item product\product.json dist-artifacts\_staging\
Copy-Item extensions\ai-hub\package.json dist-artifacts\_staging\extension.package.json
Copy-Item ThirdPartyNotices.txt dist-artifacts\_staging\
Copy-Item build-metadata\extension-sbom.cdx.json dist-artifacts\_staging\

$env:AIHUB_PLATFORM = "windows-x64"
if (-not $env:AIHUB_CHANNEL) { $env:AIHUB_CHANNEL = "preview" }
if (-not $env:AIHUB_UNSIGNED) { $env:AIHUB_UNSIGNED = "1" }
node scripts/write-artifact-metadata.mjs

if (-not (Test-Path dist-artifacts\windows-x64\artifact-metadata.json)) { throw "metadata missing" }
$m = Get-Content dist-artifacts\windows-x64\artifact-metadata.json -Raw | ConvertFrom-Json
if (-not $m.upstreamSha) { throw "upstreamSha missing" }
if (-not $m.extensionVersion) { throw "extensionVersion missing" }
if (-not $m.claimed_platform) { throw "platform not claimed" }
Write-Host "smoke-overlay OK $($m.extensionVersion) $($m.upstreamSha.Substring(0,12))"
