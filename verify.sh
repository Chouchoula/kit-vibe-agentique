#!/usr/bin/env bash
# Diagnostic de l'environnement et du kit (macOS, Linux, Git Bash).
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Node.js 18+ est requis."; exit 1; }
node .kit/kit.mjs doctor
code=$?
node .kit/kit.mjs validate || code=1
exit $code
