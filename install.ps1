<#
.SYNOPSIS
  Installateur kit-vibe-agentique pour Windows (PowerShell 5.1+ ou PowerShell 7).
.EXAMPLE
  .\install.ps1                                  # mode interactif
  .\install.ps1 -Project ..\mon-app -Level L2    # installe le kit dans un projet
  .\install.ps1 -Global                          # skills disponibles dans tous les projets
  .\install.ps1 -WithConnectTool                 # ajoute Connect Tool (facultatif)
  Options : -Lang fr|en (langue des agents, défaut fr)  -Update (rafraîchir un projet déjà équipé)  -Yes (répondre oui)
#>
param(
  [string]$Project = '',
  [ValidateSet('', 'L1', 'L2', 'L3')][string]$Level = '',
  [ValidateSet('', 'fr', 'en')][string]$Lang = '',
  [switch]$Global,
  [switch]$WithConnectTool,
  [switch]$Update,
  [switch]$Yes
)
$ErrorActionPreference = 'Stop'
$KitDir = $PSScriptRoot
$Interactive = -not ($Project -or $Global -or $WithConnectTool)

function Say($m)  { Write-Host "[kit] $m" -ForegroundColor Cyan }
function Ok($m)   { Write-Host "[ok] $m" -ForegroundColor Green }
function Warn($m) { Write-Host "[!] $m" -ForegroundColor Yellow }
function Has($n)  { return $null -ne (Get-Command $n -ErrorAction SilentlyContinue) }
function Ask($m)  {
  if ($Yes) { return $true }
  $a = Read-Host "$m [o/N]"
  return ($a -match '^(o|oui|y|yes)$')
}
function NodeVersion {
  if (-not (Has 'node')) { return [version]'0.0.0' }
  return [version](((& node --version) -replace '^v', '').Split('-')[0])
}

# 1. Node.js >= 18 (seule dépendance obligatoire)
$nv = NodeVersion
if ($nv -lt [version]'18.0.0') {
  Warn "Node.js 18 ou plus est requis (détecté : $nv)."
  if ((Has 'winget') -and (Ask 'Installer Node.js LTS avec winget ?')) {
    winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    Warn 'Ferme puis rouvre le terminal, et relance .\install.ps1.'
  } else {
    Warn 'Installe Node.js LTS depuis https://nodejs.org puis relance .\install.ps1.'
  }
  exit 1
}
Ok "Node.js $nv"

Push-Location $KitDir
try {
  & node .kit/kit.mjs build | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Génération des fichiers du kit échouée.' }
  Ok 'Agents, commandes et skills générés'

  # 2. Mode interactif
  if ($Interactive) {
    Write-Host ''
    $Project = Read-Host "Installer le kit dans un projet ? Indique son dossier (Entrée pour passer)"
    if ($Project -and -not $Level) {
      Write-Host '  Niveau de sécurité : 1 = L1 Essentiel · 2 = L2 Renforcé (recommandé) · 3 = L3 Critique'
      $c = Read-Host '  Ton choix [2]'
      $Level = @{ '1' = 'L1'; '3' = 'L3' }[$c]
      if (-not $Level) { $Level = 'L2' }
    }
    if (Ask 'Installer aussi les skills globalement (disponibles dans tous tes projets) ?') { $Global = $true }
    if (Ask 'Installer Connect Tool (facultatif : connexion de services via Chrome, nécessite uv et OpenCLI) ?') { $WithConnectTool = $true }
  }

  # 3. Installation dans un projet
  if ($Project) {
    if (-not (Test-Path $Project -PathType Container)) { throw "Dossier introuvable : $Project" }
    $initArgs = @('.kit/kit.mjs', 'init', $Project)
    if ($Level) { $initArgs += @('--level', $Level) }
    if ($Lang) { $initArgs += @('--lang', $Lang) }
    if ($Update) { $initArgs += '--update' }
    & node @initArgs
    if ($LASTEXITCODE -ne 0) { throw 'Installation dans le projet échouée.' }
  }

  # 4. Skills globales (gestionnaire « skills » de Vercel : Node 22.20+)
  $skillsOk = (NodeVersion) -ge [version]'22.20.0'
  if ($Global) {
    if ($skillsOk) {
      Say 'Installation globale des skills du kit…'
      & npx --yes skills add (Join-Path $KitDir '.agents/skills') --skill '*' -g --copy -y
      if ($LASTEXITCODE -eq 0) { Ok 'Skills installées globalement' }
      else { Warn "Échec de l'installation globale. Les skills restent utilisables projet par projet (-Project)." }
    } else {
      Warn "Installation globale ignorée : Node.js 22.20+ requis par « npx skills » (actuel : $(NodeVersion))."
    }
  }

  # 5. Connect Tool (facultatif)
  if ($WithConnectTool) {
    Say 'Connect Tool (Servosity) — facultatif.'
    if (-not (Has 'uv') -and (Ask "uv est absent. L'installer (script officiel astral.sh) ?")) {
      powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
      Warn 'Si uv reste introuvable, rouvre le terminal.'
    }
    if (-not (Has 'opencli') -and (Ask "OpenCLI est absent. L'installer avec npm (global) ?")) {
      npm install -g @jackwener/opencli
    }
    if ((Has 'uv') -and (Has 'opencli') -and $skillsOk) {
      & npx --yes skills add Servosity/msp-skills --skill connect-tool -g --copy -y
      if ($LASTEXITCODE -eq 0) { Ok 'Connect Tool installé' } else { Warn 'Connect Tool non installé. Voir docs/CONNECT-TOOL.md.' }
      if (Ask "Ouvrir la page de l'extension Chrome OpenCLI ?") {
        Start-Process 'https://chromewebstore.google.com/detail/opencli/ildkmabpimmkaediidaifkhjpohdnifk'
      }
    } else {
      Warn 'Connect Tool non installé : uv, OpenCLI et Node.js 22.20+ sont nécessaires. Le reste du kit fonctionne sans.'
    }
  }

  Write-Host ''
  Ok 'Terminé.'
  if ($Project) {
    Write-Host '  Étapes suivantes :'
    Write-Host "   1. Ouvre $Project dans Claude Code, Codex ou VS Code (Copilot)."
    Write-Host '   2. Lance la commande /demarrer (ou demande : « Lis AGENTS.md et présente le kit »).'
    Write-Host '   3. Tableau de bord : node .kit/kit.mjs status'
  } else {
    Write-Host '  Pour équiper un projet : .\install.ps1 -Project ..\mon-projet'
  }
}
finally {
  Pop-Location
}
