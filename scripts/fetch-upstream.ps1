# Shallow-fetch pinned Code-OSS into .cache/vscode (gitignored).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$UpstreamFile = Join-Path $Root "UPSTREAM"
$Cache = Join-Path $Root ".cache\vscode"

$tag = ($null); $sha = ($null)
Get-Content $UpstreamFile | ForEach-Object {
  if ($_ -match '^UPSTREAM_TAG=(.+)$') { $tag = $Matches[1].Trim() }
  if ($_ -match '^UPSTREAM_SHA=(.+)$') { $sha = $Matches[1].Trim() }
}
if (-not $tag -or -not $sha) { throw "UPSTREAM_TAG/SHA missing in UPSTREAM" }

Write-Host "Fetching microsoft/vscode $tag ($sha) → $Cache"
New-Item -ItemType Directory -Force -Path (Split-Path $Cache) | Out-Null

# Prefer depth-1 tag clone (more reliable than partial blob filter on flaky networks).
if (-not (Test-Path (Join-Path $Cache ".git"))) {
  $env:GIT_HTTP_VERSION = "HTTP/1.1"
  git clone --depth 1 --branch $tag --single-branch https://github.com/microsoft/vscode.git $Cache
} else {
  Push-Location $Cache
  git fetch --depth 1 origin tag $tag
  git checkout $sha
  Pop-Location
}

Push-Location $Cache
$head = (git rev-parse HEAD).Trim()
Pop-Location
if ($head -ne $sha) {
  Push-Location $Cache
  git checkout $sha
  $head = (git rev-parse HEAD).Trim()
  Pop-Location
}
if ($head -ne $sha) { throw "Expected $sha got $head" }
$pkg = Join-Path $Cache "package.json"
if (-not (Test-Path $pkg)) {
  throw "Checkout incomplete: missing package.json (partial clone). Re-run or delete .cache/vscode and retry with GIT_HTTP_VERSION=HTTP/1.1"
}
Write-Host "OK upstream at $head"
