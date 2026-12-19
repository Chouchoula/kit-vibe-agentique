# Diagnostic de l'environnement et du kit (Windows PowerShell).
$ErrorActionPreference = 'Continue'
Push-Location $PSScriptRoot
try {
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'Node.js 18+ est requis.' -ForegroundColor Red; exit 1 }
  & node .kit/kit.mjs doctor
  $code = $LASTEXITCODE
  & node .kit/kit.mjs validate
  if ($LASTEXITCODE -ne 0) { $code = 1 }
  exit $code
} finally { Pop-Location }
