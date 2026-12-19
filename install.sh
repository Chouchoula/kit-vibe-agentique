#!/usr/bin/env bash
# Installateur kit-vibe-agentique — macOS, Linux, Windows (Git Bash / WSL).
# Usage :
#   ./install.sh                                   mode interactif
#   ./install.sh --project ../mon-app --level L2   installe le kit dans un projet
#   ./install.sh --global                          installe les skills pour tous tes projets
#   ./install.sh --with-connect-tool               ajoute Connect Tool (facultatif)
#   Options : --lang fr|en (langue des agents, défaut fr)  --update (rafraîchir un projet déjà équipé)  --yes (répondre oui)  --help
set -euo pipefail

KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT=""; LEVEL=""; LANG_KIT=""; GLOBAL=0; CONNECT=0; UPDATE=0; YES=0; INTERACTIVE=1

say()  { printf '\033[36m[kit]\033[0m %s\n' "$*"; }
ok()   { printf '\033[32m[ok]\033[0m %s\n' "$*"; }
warn() { printf '\033[33m[!]\033[0m %s\n' "$*"; }
die()  { printf '\033[31m[erreur]\033[0m %s\n' "$*" >&2; exit 1; }
has()  { command -v "$1" >/dev/null 2>&1; }
ask()  { # ask "question" -> 0 si oui
  [ "$YES" = 1 ] && return 0
  local a; read -r -p "$1 [o/N] " a || true
  [[ "$a" =~ ^([oO]|[oO]ui|[yY]|[yY]es)$ ]]
}
usage() { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 0; }

while [ $# -gt 0 ]; do
  case "$1" in
    --project) PROJECT="${2:-}"; shift 2; INTERACTIVE=0 ;;
    --level) LEVEL="$(printf '%s' "${2:-}" | tr '[:lower:]' '[:upper:]')"; shift 2 ;;
    --lang) LANG_KIT="$(printf '%s' "${2:-}" | tr '[:upper:]' '[:lower:]')"; shift 2 ;;
    --global) GLOBAL=1; INTERACTIVE=0; shift ;;
    --with-connect-tool) CONNECT=1; INTERACTIVE=0; shift ;;
    --update) UPDATE=1; shift ;;
    --yes|-y) YES=1; shift ;;
    --help|-h) usage ;;
    *) die "Option inconnue : $1 (voir --help)" ;;
  esac
done

# 1. Node.js >= 18 (seule dépendance obligatoire)
if ! has node; then
  warn "Node.js est requis (version 18 ou plus)."
  echo "  macOS : brew install node   ·   Linux : https://nodejs.org ou nvm   ·   Windows : winget install OpenJS.NodeJS.LTS"
  exit 1
fi
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 18 ] || die "Node.js $(node --version) détecté : version 18 minimum requise."
ok "Node.js $(node --version)"

cd "$KIT_DIR"
node .kit/kit.mjs build >/dev/null
ok "Agents, commandes et skills générés"

# 2. Mode interactif
if [ "$INTERACTIVE" = 1 ]; then
  echo
  say "Installer le kit dans un projet ? Indique son dossier (Entrée pour passer) :"
  read -r PROJECT || true
  if [ -n "$PROJECT" ] && [ -z "$LEVEL" ]; then
    echo "  Niveau de sécurité : 1 = L1 Essentiel · 2 = L2 Renforcé (recommandé) · 3 = L3 Critique"
    read -r -p "  Ton choix [2] : " c || true
    case "${c:-2}" in 1) LEVEL=L1 ;; 3) LEVEL=L3 ;; *) LEVEL=L2 ;; esac
  fi
  ask "Installer aussi les skills globalement (disponibles dans tous tes projets) ?" && GLOBAL=1
  ask "Installer Connect Tool (facultatif : connexion de services via Chrome, nécessite uv et OpenCLI) ?" && CONNECT=1
fi

# 3. Installation dans un projet
if [ -n "$PROJECT" ]; then
  [ -d "$PROJECT" ] || die "Dossier introuvable : $PROJECT"
  args=(init "$PROJECT")
  [ -n "$LEVEL" ] && args+=(--level "$LEVEL")
  [ -n "$LANG_KIT" ] && args+=(--lang "$LANG_KIT")
  [ "$UPDATE" = 1 ] && args+=(--update)
  node .kit/kit.mjs "${args[@]}"
fi

# 4. Skills globales (gestionnaire « skills » de Vercel : Node 22.20+)
node_ok_for_skills() { node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=20)?0:1)'; }
if [ "$GLOBAL" = 1 ]; then
  if node_ok_for_skills; then
    say "Installation globale des skills du kit…"
    if npx --yes skills add "$KIT_DIR/.agents/skills" --skill '*' -g --copy -y; then
      ok "Skills installées globalement"
    else
      warn "Échec de l'installation globale. Les skills restent utilisables projet par projet (--project)."
    fi
  else
    warn "Installation globale ignorée : Node.js 22.20+ requis par « npx skills » (actuel : $(node --version))."
  fi
fi

# 5. Connect Tool (facultatif)
if [ "$CONNECT" = 1 ]; then
  say "Connect Tool (Servosity) — facultatif."
  if ! has uv; then
    if ask "uv est absent. L'installer (script officiel astral.sh) ?"; then
      curl -LsSf https://astral.sh/uv/install.sh | sh || warn "Installation de uv échouée."
    fi
  fi
  if ! has opencli; then
    if ask "OpenCLI est absent. L'installer avec npm (global) ?"; then
      npm install -g @jackwener/opencli || warn "Installation d'OpenCLI échouée."
    fi
  fi
  if has uv && has opencli && node_ok_for_skills; then
    if npx --yes skills add Servosity/msp-skills --skill connect-tool -g --copy -y; then
      ok "Connect Tool installé"
    else
      warn "Connect Tool non installé. Voir docs/CONNECT-TOOL.md."
    fi
    echo "  Ajoute l'extension Chrome OpenCLI : https://chromewebstore.google.com/detail/opencli/ildkmabpimmkaediidaifkhjpohdnifk"
  else
    warn "Connect Tool non installé : uv, OpenCLI et Node.js 22.20+ sont nécessaires. Le reste du kit fonctionne sans."
  fi
fi

echo
ok "Terminé."
if [ -n "$PROJECT" ]; then
  echo "  Étapes suivantes :"
  echo "   1. Ouvre $PROJECT dans Claude Code, Codex ou VS Code (Copilot)."
  echo "   2. Lance la commande /demarrer (ou demande : « Lis AGENTS.md et présente le kit »)."
  echo "   3. Tableau de bord : node .kit/kit.mjs status"
else
  echo "  Pour équiper un projet : ./install.sh --project ../mon-projet"
fi
