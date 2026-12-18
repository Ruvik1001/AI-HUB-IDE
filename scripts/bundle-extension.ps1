# Copy AI-HUB extension into Code-OSS extensions/ for built-in load (dev).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Cache = Join-Path $Root ".cache\vscode"
$ExtSrc = Join-Path $Root "extensions\ai-hub"
$ExtDst = Join-Path $Cache "extensions\ai-hub"
if (-not (Test-Path $Cache)) { throw "Missing cache — fetch-upstream first" }

Push-Location $ExtSrc
if (-not (Test-Path "node_modules")) { npm ci }
npm run compile
Pop-Location

if (Test-Path $ExtDst) { Remove-Item $ExtDst -Recurse -Force }
New-Item -ItemType Directory -Force -Path $ExtDst | Out-Null
Copy-Item "$ExtSrc\package.json" $ExtDst
Copy-Item "$ExtSrc\out" (Join-Path $ExtDst "out") -Recurse
Copy-Item "$ExtSrc\media" (Join-Path $ExtDst "media") -Recurse -ErrorAction SilentlyContinue
# Record allowlist pin
$allow = Get-Content (Join-Path $Root "extensions\allowlist.json") -Raw
if ($allow -notmatch 'ai-hub.ai-hub') { throw "allowlist missing ai-hub.ai-hub" }
Write-Host "Bundled extension → $ExtDst (allowlist OK)"
