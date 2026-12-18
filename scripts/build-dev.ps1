# Developer compile of cached Code-OSS (Windows). Follows upstream wiki for this SHA.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Cache = Join-Path $Root ".cache\vscode"
$Status = Join-Path $Root "build-metadata\BUILD_STATUS.md"
New-Item -ItemType Directory -Force -Path (Split-Path $Status) | Out-Null

if (-not (Test-Path $Cache)) { throw "Run fetch-upstream.ps1 first" }

$node = (node -v)
Write-Host "Host Node: $node (upstream .nvmrc wants 22.20.0)"

Push-Location $Cache
try {
  if (-not (Test-Path "node_modules")) {
    Write-Host "npm ci (long)…"
    npm ci
  }
  Write-Host "npm run compile…"
  npm run compile
  $ok = $true
  $msg = "compile OK"
} catch {
  $ok = $false
  $msg = $_.Exception.Message
} finally {
  Pop-Location
}

$sha = (git -C $Cache rev-parse HEAD).Trim()
@"
# BUILD_STATUS

- when: $((Get-Date).ToUniversalTime().ToString('o'))
- platform: windows
- host_node: $node
- upstream_sha: $sha
- success: $ok
- detail: $msg

Checksums of product overlay:
$((Get-FileHash (Join-Path $Root 'product\product.json') -Algorithm SHA256).Hash)

"@ | Set-Content $Status -Encoding utf8

if (-not $ok) {
  Write-Host "BUILD FAILED — see $Status"
  exit 1
}
Write-Host "BUILD OK — launch via .cache\vscode\scripts\code.bat (after compile)"
Write-Host "Record smoke results in build-metadata\SMOKE_RESULT.md"
