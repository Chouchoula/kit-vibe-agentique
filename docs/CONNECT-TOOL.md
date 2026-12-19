# Connect Tool (facultatif)

[Connect Tool](https://github.com/servosity/msp-skills/tree/main/skills/connect-tool) est une compétence (Agent Skill) open source de Servosity. Elle aide un agent à connecter un CLI, un serveur MCP ou une autre skill à un service (clé API, OAuth) **sans que le secret passe par la conversation** : elle pilote ton Chrome déjà connecté via OpenCLI et range le secret dans le coffre du système (Trousseau macOS, Gestionnaire d'identification Windows).

Le kit fonctionne entièrement sans elle. Elle n'est ni un serveur MCP, ni un fournisseur de modèle.

## Installation
| Système | Commande |
|---|---|
| macOS, Linux, Git Bash | `./install.sh --with-connect-tool` |
| Windows | `.\install.ps1 -WithConnectTool` |
| Claude Code (marketplace) | `/plugin marketplace add https://github.com/servosity/msp-skills.git` puis `/plugin install connect-tool@msp-skills` |

Prérequis : Google Chrome, Node.js 22.20+, [uv](https://docs.astral.sh/uv/), [OpenCLI](https://github.com/jackwener/opencli) (`npm install -g @jackwener/opencli`) et son [extension Chrome](https://chromewebstore.google.com/detail/opencli/ildkmabpimmkaediidaifkhjpohdnifk). L'installateur propose uv et OpenCLI et demande confirmation avant chaque installation.

uv sert seulement à exécuter les scripts Python de Connect Tool : **tes applications n'ont pas besoin d'être en Python**.

## Utilisation sûre
1. Indique le service et les permissions exactes (scopes) souhaitées.
2. Demande à l'agent : `run the connect-tool dependency check`.
3. Vérifie que le Chrome piloté est connecté au bon compte.
4. Laisse Connect Tool capturer et stocker le secret ; ne le colle jamais dans la conversation.
5. Exige une lecture authentifiée réelle et non destructive comme preuve de connexion.
6. En cas de doute sur la session ou le compte, arrêter.

## Limites connues
La documentation de Servosity indique que la prise en charge Windows est plus récente et moins éprouvée que macOS (Gestionnaire d'identification, certains flux OAuth, liaison Chrome). Si une commande OpenCLI ne retourne rien, recharger l'extension dans `chrome://extensions` ; sous Windows, préférer OpenCLI installé par npm.

## Sources
- https://github.com/servosity/msp-skills
- https://msp-skills.compoundingteams.com/skills/connect-tool/
- https://github.com/jackwener/opencli
- https://github.com/vercel-labs/skills
