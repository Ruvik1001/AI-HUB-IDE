$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
node scripts/check-hub-ide-contract.mjs
Set-Location extensions\ai-hub
if (-not (Test-Path node_modules)) { npm ci }
npm test
Write-Host "OK: IDE extension dev_check finished"
