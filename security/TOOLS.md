# Scanners de sécurité

**Scanner de paiements intégré :** toujours lancé par `node .kit/kit.mjs scan` (règles PAY001 à PAY005, voir la skill `paiements-agregateurs`). PAY001 (clé secrète de paiement dans le code client) et PAY002 (secret dans une variable publique) bloquent la livraison ; PAY003 à PAY005 sont des indices à confirmer.

**Scanner d'e-mails intégré :** lancé lui aussi par `node .kit/kit.mjs scan` (règles MAIL001 à MAIL005, voir la skill `emails-transactionnels`). MAIL001 (clé d'envoi dans le code client) et MAIL002 (clé dans une variable publique) bloquent la livraison ; MAIL003 à MAIL005 sont des indices à confirmer.

**Scanner de durcissement intégré :** lancé par `node .kit/kit.mjs scan` (règles DUR001 à DUR021, voir [docs/CHECKLIST-SECURITE.md](../docs/CHECKLIST-SECURITE.md) et la commande `/securiser`). Les fichiers secrets exposés dans un dossier public (DUR008), un `.env` suivi par Git (DUR017) et les secrets ou `.env` trouvés dans l'historique Git (DUR020, DUR021) sont classés comme secrets et bloquent la livraison ; les autres règles sont des indices à confirmer par la revue. Les valeurs des secrets ne sont jamais recopiées dans le rapport.

**Historique Git :** en plus de l'analyse des fichiers (`--no-git`), le scanner `gitleaks-historique` lit tous les commits de toutes les branches (`--log-opts=--all`, secrets masqués). Un secret trouvé dans l'historique doit être **révoqué et remplacé** : le retirer de l'historique ne suffit pas, il a pu être copié.

**Sans rien installer :** si un scanner manque mais que Docker est démarré, `node .kit/kit.mjs scan` lance son image officielle (projet monté en lecture seule, gitleaks sans réseau). `--docker` force Docker, `--no-docker` l'interdit. Pour épingler une version : `KIT_IMAGE_GITLEAKS=zricethezav/gitleaks:<version>` (idem `KIT_IMAGE_SEMGREP`, `KIT_IMAGE_OSV_SCANNER`, `KIT_IMAGE_TRIVY`).

Tous sont facultatifs. Le kit détecte ceux qui sont installés (`node .kit/kit.mjs doctor`) et les lance avec `node .kit/kit.mjs scan`. Les rapports SARIF sont écrits dans `security/reports/` et lus par la porte de livraison.

| Outil | Rôle | Installation | Commande lancée par le kit |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | secrets | `brew install gitleaks` · `winget install Gitleaks.Gitleaks` · binaire GitHub | `gitleaks detect --no-git --source . --redact --report-format sarif …` |
| [Semgrep](https://semgrep.dev/) | SAST multi-langages | `pipx install semgrep` · `brew install semgrep` | `semgrep scan --config auto --sarif …` |
| [OSV-Scanner](https://google.github.io/osv-scanner/) | vulnérabilités des dépendances | `brew install osv-scanner` · `go install github.com/google/osv-scanner/v2/cmd/osv-scanner@latest` · binaire GitHub | `osv-scanner scan source -r . --format sarif …` |
| [Trivy](https://trivy.dev/) | dépendances, mauvaises configurations | `brew install trivy` · `winget install AquaSecurity.Trivy` | `trivy fs . --scanners vuln,misconfig --format sarif …` |
| [OWASP ZAP](https://www.zaproxy.org/) | DAST (application déployée) | Docker `zaproxy/zap-stable` | jamais automatique : uniquement sur autorisation (voir `SECURITY-LEVELS.md`) |
| [Strix](https://github.com/usestrix/strix) (Apache-2.0) | Test d'intrusion par agents IA (web, API, code) | `pipx install strix-agent` + Docker + clé d'API d'un modèle (`STRIX_LLM`, `LLM_API_KEY`) | jamais automatique ; verrouillé par le hook : autorisation valide, cibles dans `scope`, `-n` et `--max-budget` obligatoires. Lancer via `node .kit/kit.mjs strix -- <arguments>` (mêmes contrôles sur Claude Code, Codex et Copilot) ; résultats importés par `node .kit/kit.mjs strix-import`. `strix_runs/` et `.strix/` sont ignorés par Git |

Sous Windows sans gestionnaire de paquets, téléchargez les binaires depuis les pages GitHub officielles et ajoutez leur dossier au `PATH`.

## Précautions
- Semgrep `--config auto` télécharge des règles et envoie des métriques anonymes ; utilisez `--config p/default` ou `--metrics off` selon votre politique.
- OSV-Scanner et Trivy téléchargent des bases de vulnérabilités au premier lancement.
- Les scanners produisent des faux positifs : un constat doit être confirmé par l'analyse avant d'être corrigé ou classé `false_positive` dans `security/findings.json`.
- Aucune option de correction automatique (`--autofix`, `--fix`) pendant un audit : le hook du kit les refuse pour les agents en lecture seule.
