$ErrorActionPreference = 'Stop'
Set-Location 'D:\Projects\MI-games'

Write-Host '1/3 Sinhronizeju Mag Favorites un ekranuznemumus no lokala AI Spelu Pults...' -ForegroundColor Cyan
node .\sync-from-pults.cjs

Write-Host '2/3 Parbaudu izmainas Git...' -ForegroundColor Cyan
git add -A
$status = git status --porcelain
if (-not $status) {
  Write-Host 'Viss jau ir aktuals — nav jaunu izmainu ko publicet!' -ForegroundColor Green
  exit 0
}

$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
git commit -m "Atjaunots Mag Favorites katalogs ($stamp)"

Write-Host '3/3 Sutu uz GitHub (MI-games)...' -ForegroundColor Cyan
git push origin main

Write-Host 'Gatavs! https://magnificolv.github.io/MI-games/ atjaunosies ~30 sekundes.' -ForegroundColor Green
