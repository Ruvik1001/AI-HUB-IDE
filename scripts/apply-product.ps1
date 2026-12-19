$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Cache = Join-Path $Root ".cache\vscode"
$Product = Join-Path $Root "product\product.json"
if (-not (Test-Path $Cache)) { throw "Missing $Cache — run fetch-upstream.ps1 first" }
node "$Root\scripts\merge-product.mjs"
if ($LASTEXITCODE -ne 0) { throw "merge-product.mjs failed" }
Write-Host "Merged product/product.json onto upstream .cache/vscode/product.json"
node "$Root\scripts\apply-core-branding.mjs" $Cache
if ($LASTEXITCODE -ne 0) { throw "apply-core-branding.mjs failed" }
node "$Root\scripts\hide-builtin-ai-chrome.mjs" $Cache
if ($LASTEXITCODE -ne 0) { throw "hide-builtin-ai-chrome.mjs failed" }
node "$Root\scripts\strip-copilot-payload.mjs" $Cache
if ($LASTEXITCODE -ne 0) { throw "strip-copilot-payload.mjs failed" }
# Remove Microsoft Marketplace / update leftovers if present in other configs — product.json is primary.
$meta = Join-Path $Root "build-metadata\last-apply.json"
New-Item -ItemType Directory -Force -Path (Split-Path $meta) | Out-Null
$merged = Join-Path $Cache "product.json"
@{
  applied_at = (Get-Date).ToUniversalTime().ToString("o")
  overlay_sha256 = (Get-FileHash $Product -Algorithm SHA256).Hash.ToLower()
  product_sha256 = (Get-FileHash $merged -Algorithm SHA256).Hash.ToLower()
  upstream_head = (git -C $Cache rev-parse HEAD).Trim()
} | ConvertTo-Json | Set-Content $meta -Encoding utf8
Write-Host "Wrote $meta"
