# Installation pas à pas

## Prérequis
- **Node.js 18 ou plus** (seule dépendance obligatoire) : `node --version`.
- Un outil IA : Claude Code, Codex CLI, VS Code avec GitHub Copilot, OpenCode…
- Facultatif : Git, les scanners de `security/TOOLS.md`, Node.js 22.20+ pour l'installation globale des skills, uv + OpenCLI pour Connect Tool.

## 1. Récupérer le kit
```bash
git clone https://github.com/Chouchoula/kit-vibe-agentique.git
cd kit-vibe-agentique
```
Ou télécharger le ZIP depuis GitHub et le décompresser.

## 2. Équiper un projet
| Système | Commande |
|---|---|
| macOS, Linux, Git Bash, WSL | `./install.sh --project ../mon-app --level L2` |
| Windows PowerShell | `.\install.ps1 -Project ..\mon-app -Level L2` |
| N'importe où (Node seul) | `node .kit/kit.mjs init ../mon-app --level L2` |

Sans argument, `install.sh` / `install.ps1` passent en mode interactif.

**Langue** : ajoute `--lang en` (`-Lang en` sous PowerShell) pour installer agents, commandes et skills en anglais. Le choix est enregistré dans `kit.config.json` à la racine du projet ; `--update` le conserve. Pour repasser en français : `node .kit/kit.mjs init ../mon-app --update --lang fr`.

Si PowerShell refuse le script : `powershell -ExecutionPolicy Bypass -File .\install.ps1`.

Ce qui est ajouté au projet : `.agents/`, `.claude/`, `.codex/`, `.github/agents`, `.github/prompts`, `.github/workflows/kit-security-gate.yml`, `.kit/`, `security/`, `AGENTS.md`, `CLAUDE.md`, et quelques lignes dans `.gitignore` (`.env`, rapports de scanners). Les fichiers existants ne sont jamais écrasés.

## 3. Vérifier
```bash
cd ../mon-app
node .kit/kit.mjs doctor
node .kit/kit.mjs status
```
Puis, dans l'outil IA : `/demarrer` (Claude Code, Copilot) ou « Lis AGENTS.md et liste les agents et skills disponibles, sans rien modifier » (Codex, OpenCode).

## 4. Adapter
Complète la section « Spécificités du projet » d'`AGENTS.md` : commandes de build et de test réelles, conventions, zones sensibles.

## Options
| Besoin | macOS / Linux | Windows |
|---|---|---|
| Skills disponibles dans tous les projets | `./install.sh --global` | `.\install.ps1 -Global` |
| Connect Tool (facultatif) | `./install.sh --with-connect-tool` | `.\install.ps1 -WithConnectTool` |
| Mettre à jour un projet équipé | `./update.sh --project ../mon-app` | `.\update.ps1 -Project ..\mon-app` |
| Diagnostic | `./verify.sh` | `.\verify.ps1` |

## Désinstaller
Supprimer dans le projet : `.kit/`, `.agents/skills/`, les fichiers générés dans `.claude/`, `.codex/agents/`, `.github/agents/`, `.github/prompts/`, ainsi que `security/` et le workflow `kit-security-gate.yml` si tu ne les utilises plus.
