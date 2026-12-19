# Build Windows x64 Electron installer from pinned Code-OSS + product overlay.
# Does NOT elevate to admin. Without Authenticode secrets → unsigned-preview.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Cache = Join-Path $Root ".cache\vscode"
$Out = Join-Path $Root "dist-artifacts\windows-x64-installer"
$MetaDir = Join-Path $Root "build-metadata"
$PortableNode = Join-Path $Root ".cache\node-v24.22.3-win-x64"
$Log = Join-Path $MetaDir "electron-installer-windows.log"

New-Item -ItemType Directory -Force -Path $Out, $MetaDir | Out-Null
if (Test-Path $PortableNode) {
  $env:Path = "$PortableNode;" + $env:Path
}

$want = "v24.22.3"
$have = (node -v)
if ($have -ne $want) {
  Write-Warning "Node $have != required $want — refusing Electron installer build"
  @"
# Electron installer status
- when: $((Get-Date).ToUniversalTime().ToString('o'))
- platform: windows-x64
- success: false
- reason: node_mismatch have=$have want=$want
"@ | Set-Content (Join-Path $MetaDir "ELECTRON_INSTALLER_STATUS.md") -Encoding utf8
  exit 2
}

if (-not (Test-Path $Cache)) { & "$Root\scripts\fetch-upstream.ps1" }
& "$Root\scripts\apply-product.ps1"
& "$Root\scripts\bundle-extension.ps1"

# Code-OSS win32 packaging calls signtool.exe even for unsigned-preview.
# Put the Windows SDK tool on PATH; do not Authenticode-sign without a cert.
$signtoolCmd = Get-Command signtool.exe -ErrorAction SilentlyContinue
if (-not $signtoolCmd) {
  $kits = Get-ChildItem "C:\Program Files (x86)\Windows Kits\10\bin" -Recurse -Filter signtool.exe -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match '\\x64\\signtool\.exe$' } |
    Sort-Object FullName -Descending |
    Select-Object -First 1
  if (-not $kits) { throw "signtool.exe not found; Windows SDK is required to package win32" }
  $env:Path = "$($kits.DirectoryName);" + $env:Path
  Write-Host "Using signtool from $($kits.FullName)"
}

$prod = Get-Content (Join-Path $Cache "product.json") -Raw
if ($prod -match "marketplace\.visualstudio\.com") { throw "Marketplace URL leaked into product.json" }
if ($prod -notmatch "AI-HUB IDE") { throw "Branding missing" }
if ($prod -match '"quality"\s*:') {
  throw "Merged product.json must omit quality (OSS packaging and compile-cache skip)"
}
if ($prod -match 'GitHub\.copilot') {
  throw "Merged product.json still contains GitHub Copilot product hooks"
}
if ($prod -notmatch 'aihub\.disabled-chat-agent') {
  throw "Merged product.json missing required defaultChatAgent stub"
}

# @vscode/ripgrep postinstall uses api.github.com unless the zip is already cached.
# Prefetch from the GitHub release download URL so CI is not blocked by unauthenticated 403s.
if (-not $env:GITHUB_TOKEN -and $env:GH_TOKEN) {
  $env:GITHUB_TOKEN = $env:GH_TOKEN
}
$rgCache = Join-Path $env:TEMP "vscode-ripgrep-cache-1.17.1"
$rgAsset = "ripgrep-v15.0.1-x86_64-pc-windows-msvc.zip"
New-Item -ItemType Directory -Force -Path $rgCache | Out-Null
$rgDest = Join-Path $rgCache $rgAsset
if (-not (Test-Path $rgDest) -or ((Get-Item $rgDest).Length -lt 100000)) {
  $rgUrl = "https://github.com/microsoft/ripgrep-prebuilt/releases/download/v15.0.1/$rgAsset"
  Write-Host "Prefetching $rgAsset for @vscode/ripgrep"
  Invoke-WebRequest -Uri $rgUrl -OutFile $rgDest
}

Push-Location $Cache
try {
  corepack enable | Out-Null
  corepack prepare pnpm@12.26.0 --activate | Out-Null
  if (-not (Test-Path "node_modules")) {
    Write-Host "pnpm install --frozen-lockfile (long)…"
    pnpm install --frozen-lockfile 2>&1 | Tee-Object -FilePath $Log
    if ($LASTEXITCODE -ne 0) { throw "pnpm install failed — see $Log" }
  }
  # User-setup requires a previously built client payload (vscode-win32-x64).
  # Do not treat a plain editor binary as an installer.
  $tasks = pnpm run gulp --tasks-simple 2>&1 | Out-String
  if ($tasks -notmatch [regex]::Escape("vscode-win32-x64")) {
    throw "No vscode-win32-x64 gulp payload task found. Dump saved to log."
  }
  Write-Host "Running gulp vscode-win32-x64 …"
  pnpm run gulp vscode-win32-x64 2>&1 | Tee-Object -FilePath $Log -Append
  if ($LASTEXITCODE -ne 0) { throw "gulp vscode-win32-x64 failed — see $Log" }

  $payloadRoot = Join-Path (Split-Path -Parent $Cache) "VSCode-win32-x64"
  node "$Root\scripts\strip-copilot-payload.mjs" $payloadRoot
  if ($LASTEXITCODE -ne 0) { throw "failed to strip Copilot from Windows payload" }
  node "$Root\scripts\apply-core-branding.mjs" $payloadRoot
  if ($LASTEXITCODE -ne 0) { throw "failed to brand Windows payload" }
  node "$Root\scripts\hide-builtin-ai-chrome.mjs" $payloadRoot
  if ($LASTEXITCODE -ne 0) { throw "failed to hide built-in AI chrome in Windows payload" }
  node "$Root\scripts\grep-packaged-ui.mjs" $payloadRoot
  if ($LASTEXITCODE -ne 0) { throw "packaged UI still contains VS Code/Copilot strings" }
  $aiHubPayload = Join-Path $payloadRoot "resources\app\extensions\ai-hub\package.json"
  if (-not (Test-Path $aiHubPayload)) {
    throw "bundled ai-hub extension missing from Windows payload"
  }

  # Inno code.iss copies tools\* (inno_updater.exe). Payload packaging does not
  # populate that folder; upstream requires vscode-win32-x64-inno-updater first.
  if ($tasks -notmatch [regex]::Escape("vscode-win32-x64-inno-updater")) {
    throw "No vscode-win32-x64-inno-updater gulp task found after payload build."
  }
  Write-Host "Running gulp vscode-win32-x64-inno-updater …"
  pnpm run gulp vscode-win32-x64-inno-updater 2>&1 | Tee-Object -FilePath $Log -Append
  if ($LASTEXITCODE -ne 0) { throw "gulp vscode-win32-x64-inno-updater failed — see $Log" }
  $payloadTools = Join-Path (Split-Path -Parent $Cache) "VSCode-win32-x64\tools\inno_updater.exe"
  if (-not (Test-Path $payloadTools)) {
    throw "inno_updater.exe missing at $payloadTools after inno-updater task"
  }

  $setupTask = $null
  foreach ($t in @("vscode-win32-x64-user-setup", "vscode-win32-x64-system-setup")) {
    if ($tasks -match [regex]::Escape($t)) { $setupTask = $t; break }
  }
  if (-not $setupTask) {
    throw "No win32-x64 Inno setup gulp task found after payload build."
  }
  Write-Host "Running gulp $setupTask …"
  pnpm run gulp $setupTask 2>&1 | Tee-Object -FilePath $Log -Append
  if ($LASTEXITCODE -ne 0) { throw "gulp $setupTask failed — see $Log" }
} finally {
  Pop-Location
}

# Collect Inno setup EXEs only. Reject Code.exe / product binaries.
$patterns = @(
  (Join-Path $Cache ".build\win32-x64\**\*Setup*.exe"),
  (Join-Path $Cache ".build\win32-x64\**\*setup*.exe"),
  (Join-Path $Cache "VSCode-win32-x64\**\*Setup*.exe"),
  (Join-Path $Root ".build\win32-x64\**\*Setup*.exe")
)
$found = @()
foreach ($p in $patterns) {
  $found += Get-ChildItem -Path $p -ErrorAction SilentlyContinue
}
$found = $found | Where-Object {
  $_.Name -match '(?i)setup' -and $_.Name -notmatch '(?i)^(code|aihub-ide|ai-hub.?ide)\.exe$'
} | Sort-Object FullName -Unique
if (-not $found -or $found.Count -eq 0) {
  @"
# Electron installer status
- when: $((Get-Date).ToUniversalTime().ToString('o'))
- platform: windows-x64
- success: false
- reason: no_exe_artifact_after_gulp
- log: $Log
"@ | Set-Content (Join-Path $MetaDir "ELECTRON_INSTALLER_STATUS.md") -Encoding utf8
  throw "Gulp finished but no .exe installer found — see $Log"
}

foreach ($f in $found) {
  Copy-Item $f.FullName -Destination $Out -Force
}
$canonicalSetup = $found | Where-Object { $_.Name -match '(?i)user.?setup|usersetup' } | Select-Object -First 1
if (-not $canonicalSetup) { $canonicalSetup = $found | Select-Object -First 1 }
Copy-Item $canonicalSetup.FullName -Destination (Join-Path $Out "aihub-ide-setup.exe") -Force

$unsigned = -not $env:WINDOWS_CERT_PFX
if (-not $unsigned) {
  & "$Root\scripts\sign-windows-authenticode.ps1" -SearchDir $Out
} else {
  Write-Host "UNSIGNED PREVIEW — no WINDOWS_CERT_PFX; labeling artifacts"
  "unsigned-preview" | Set-Content (Join-Path $Out "UNSIGNED_PREVIEW.txt") -Encoding utf8
}

$env:AIHUB_PLATFORM = "windows-x64-installer"
$env:AIHUB_CHANNEL = $(if ($env:AIHUB_CHANNEL) { $env:AIHUB_CHANNEL } else { "preview" })
$env:AIHUB_UNSIGNED = $(if ($unsigned) { "1" } else { "0" })
$env:AIHUB_ARTIFACT_KIND = "electron-installer"
New-Item -ItemType Directory -Force -Path (Join-Path $Root "dist-artifacts\_staging") | Out-Null
Copy-Item (Join-Path $Root "product\product.json") (Join-Path $Root "dist-artifacts\_staging\") -Force
Copy-Item (Join-Path $Root "ThirdPartyNotices.txt") (Join-Path $Root "dist-artifacts\_staging\") -Force
Get-ChildItem $Out -Filter *.exe | ForEach-Object {
  Copy-Item $_.FullName (Join-Path $Root "dist-artifacts\_staging\") -Force
}
node "$Root\scripts\write-artifact-metadata.mjs"

@"
# Electron installer status
- when: $((Get-Date).ToUniversalTime().ToString('o'))
- platform: windows-x64
- success: true
- unsigned: $unsigned
- artifacts: $(($found | ForEach-Object { $_.Name }) -join ', ')
- claim: NOT claimed until clean VM install/launch/update/uninstall smoke
"@ | Set-Content (Join-Path $MetaDir "ELECTRON_INSTALLER_STATUS.md") -Encoding utf8

Write-Host "Installer artifacts in $Out (unsigned=$unsigned)"
