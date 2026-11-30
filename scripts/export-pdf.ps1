# Regenerates the downloadable PDF from the running site (npm run dev or npm start must be running).
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\export-pdf.ps1 [-Url http://localhost:3000/portfolio]
param([string]$Url = "http://localhost:3000/portfolio")

$name = "Jovanic Machen - NCAS Student Challenge - Career Portfolio.pdf"
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root "public\$name"

$browser = @(
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Microsoft Edge or Google Chrome is required." }

if (Test-Path $out) { Remove-Item $out }
& $browser --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 "--print-to-pdf=$out" $Url 2>$null | Out-Null
Start-Sleep 1
if (-not (Test-Path $out)) { throw "PDF was not created." }

New-Item -ItemType Directory -Force (Join-Path $root "export") | Out-Null
Copy-Item $out (Join-Path $root "export\$name") -Force
$size = [math]::Round((Get-Item $out).Length / 1MB, 2)
"Saved public\$name ($size MB)"
