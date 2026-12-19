# Met à jour le kit puis, si demandé, un projet équipé : .\update.ps1 [-Project ..\mon-app]
param([string]$Project = '')
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
  if ((Test-Path .git) -and (Get-Command git -ErrorAction SilentlyContinue)) {
    git pull --ff-only
    if ($LASTEXITCODE -ne 0) { Write-Host '[!] git pull impossible (modifications locales ?). Mise à jour du dépôt ignorée.' -ForegroundColor Yellow }
  }
  & node .kit/kit.mjs build
  if ($Project) { & node .kit/kit.mjs init $Project --update }
  $v = [version](((& node --version) -replace '^v', '').Split('-')[0])
  if ($v -ge [version]'22.20.0') {
    & npx --yes skills update -g -y
    if ($LASTEXITCODE -ne 0) { Write-Host '[!] Mise à jour des skills globales ignorée.' -ForegroundColor Yellow }
  }
  Write-Host '[ok] Mise à jour terminée. Vérification : .\verify.ps1' -ForegroundColor Green
} finally { Pop-Location }
