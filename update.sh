#!/usr/bin/env bash
# Met à jour le kit puis, si demandé, un projet équipé : ./update.sh [--project ../mon-app]
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
if [ -d .git ] && command -v git >/dev/null 2>&1; then
  git pull --ff-only || echo "[!] git pull impossible (modifications locales ?). Mise à jour du dépôt ignorée."
fi
node .kit/kit.mjs build
if [ "${1:-}" = "--project" ] && [ -n "${2:-}" ]; then
  node .kit/kit.mjs init "$2" --update
fi
if command -v npx >/dev/null 2>&1 && node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=20)?0:1)'; then
  npx --yes skills update -g -y || echo "[!] Mise à jour des skills globales ignorée."
fi
echo "[ok] Mise à jour terminée. Vérification : ./verify.sh"
