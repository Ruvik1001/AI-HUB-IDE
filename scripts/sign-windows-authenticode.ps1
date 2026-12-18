# Authenticode sign *.exe in a directory. Fail closed if cert missing.
param(
  [Parameter(Mandatory = $true)][string]$SearchDir
)
$ErrorActionPreference = "Stop"
$pfx = $env:WINDOWS_CERT_PFX
$pass = $env:WINDOWS_CERT_PASSWORD
if (-not $pfx -or -not (Test-Path $pfx)) {
  throw "WINDOWS_CERT_PFX missing — cannot Authenticode-sign (use unsigned-preview instead)"
}
$signtool = Get-Command signtool.exe -ErrorAction SilentlyContinue
if (-not $signtool) {
  $kits = Get-ChildItem "C:\Program Files (x86)\Windows Kits\10\bin" -Recurse -Filter signtool.exe -ErrorAction SilentlyContinue |
    Select-Object -First 1
  if (-not $kits) { throw "signtool.exe not found on runner" }
  $signtool = $kits.FullName
} else {
  $signtool = $signtool.Source
}
Get-ChildItem $SearchDir -Filter *.exe | ForEach-Object {
  & $signtool sign /f $pfx /p $pass /tr http://timestamp.digicert.com /td sha256 /fd sha256 $_.FullName
  if ($LASTEXITCODE -ne 0) { throw "signtool failed for $($_.Name)" }
  Write-Host "signed $($_.Name)"
}
