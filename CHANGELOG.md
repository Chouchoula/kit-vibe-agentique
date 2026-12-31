# Changelog

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) · versions : [SemVer](https://semver.org/lang/fr/).

## [Non publié]

### Documentation
- **Site du kit (GitHub Pages)** : page d'accueil en français (`docs/index.html`) et en anglais (`docs/en/index.html`), avec description pour les moteurs de recherche, aperçu pour les réseaux sociaux, `sitemap.xml` et `.nojekyll` ; lien vers le site en tête des deux README.

## [4.9.1] — 2026-12-29
La version anglaise est vraiment en anglais.

### Corrigé
- **Messages restés en français avec `--lang en`** : tableau de bord (`status`), `doctor`, aide, `security`, `validate`, `new`, `strix`, constats des scanners (paiements, e-mails, durcissement, expérience), refus du hook pour Strix et les agents en lecture seule. Guides `security/*.md`, exemple de constats et workflow GitHub Actions traduits à l'installation.
- **Liste des 26 points installée** : `/securiser` (`/harden`) renvoyait à `docs/CHECKLIST-SECURITE.md` (`docs/SECURITY-CHECKLIST.md`), absente des projets équipés.
- **Version affichée** : dans un projet équipé, `version`, `help` donnaient la version du projet, pas celle du kit (fichier `.kit/VERSION`).
- **DUR009 (Python)** : `max_body_size` de FastAPI et Starlette reconnu ; `limit_upload_size`, qui n'existe pas, ne compte plus ; une limite à `None`, en commentaire ou `client_max_body_size 0` non plus ; lignes d'import ignorées ; projet placé sous un dossier `tests` analysé normalement.

### Ajouté
- **Scanner** : DUR009 couvre les téléversements Flask (`request.files`) et FastAPI (`UploadFile`) sans limite de taille dans le projet. Merci à @dantebo3010 (#11), premier contributeur extérieur.
- `--lang en` accepté par toutes les commandes (sauf `strix`, qui transmet ses arguments) ; noms anglais des scanners pour `scan --only` (`payments`, `hardening`, `gitleaks-history`) ; `--partial`, `--category`, `--access`.
- 3 tests, dont un qui refuse tout texte français dans une installation anglaise.

### Modifié
- Publication npm sans jeton (« Trusted Publisher » par OIDC), toujours soumise à l'approbation du mainteneur.

### Documentation
- **Vidéo de démonstration** (installation, `/securiser`, porte de sécurité) en tête des deux README ; mention « une fois le paquet publié sur npm » retirée, nombre de tests à jour.

## [4.9.0] — 2026-12-23
Accueil des contributeurs.

### Ajouté
- **Commande `node .kit/kit.mjs new skill|agent|commande <nom>`** : crée le squelette en français et, dans le dépôt du kit, en anglais, avec les parties à écrire marquées « À COMPLÉTER » / « TO COMPLETE ». `validate` refuse tant qu'il en reste, pour qu'aucun squelette vide ne soit fusionné.
- **Guides de contribution** réécrits en anglais (`CONTRIBUTING.md`) et en français (`CONTRIBUTING.fr.md`) : première contribution en 15 minutes, création d'une skill pas à pas, traduction obligatoire mais aide possible, règles des scanners, délai de réponse d'une semaine.
- **Dix premières tâches** (`docs/PREMIERES-CONTRIBUTIONS.md`, `docs/FIRST-CONTRIBUTIONS.md`, `.github/premieres-issues.json` avec leurs étiquettes) tirées des vrais manques du kit : cas de déclenchement absents, CORS et téléversement en Python, traduction du README, GIF de `/securiser`, skills hors ligne et internationalisation, deuxième application d'exemple, analyse PowerShell.
- **Formulaires de ticket** « Nouvelle skill ou nouvel agent » et « Scanner (faux positif, faille manquée) » ; lien vers le guide dans le choix du ticket ; modèle de pull request complété (traduction, cas de déclenchement, tests de règle).
- **Message de bienvenue** automatique sur la première issue ou pull request d'une personne (`.github/workflows/bienvenue.yml`), sans action tierce ni exécution du code proposé.
- Badges « contributions bienvenues » et section « Contribuer » détaillée dans les deux README ; 2 tests.

## [4.8.0] — 2026-12-19
Authentification, fichiers, notifications push et les 26 points de sécurité.

### Ajouté
- **Skill `authentification-comptes`** (français et anglais) : choix entre bibliothèque et service géré (Better Auth, Supabase Auth, Firebase Auth, Clerk, Auth0, WorkOS ; Auth.js et Lucia en fin de vie, vérifié le 19 décembre 2026), Argon2id selon l'OWASP, longueur des mots de passe selon NIST SP 800-63B-4 (15 caractères comme seul facteur), sessions et cookies sûrs, jetons mobiles dans le Keychain/Keystore, OAuth + PKCE, clés d'accès et double authentification, réinitialisation à jeton haché qui expire, limitation des tentatives, routes admin verrouillées, journal de sécurité ; exemples Node.
- **Skill `televersement-fichiers`** (français et anglais) : limites de taille, de nombre et de pixels, liste blanche vérifiée sur le contenu réel, renommage, stockage privé et URL signées, ré-encodage des images (EXIF), antivirus, contrôle d'accès au téléchargement ; exemples Multer, sharp, S3/R2, Supabase Storage.
- **Skill `notifications-push`** (français et anglais) : FCM HTTP v1 (anciennes API fermées depuis juillet 2024), APNs, Expo, Web Push (VAPID ; iOS 16.4+ seulement pour les web apps de l'écran d'accueil), demande d'autorisation en contexte (Android 13+), jetons enregistrés et nettoyés, contenu sans donnée sensible, préférences et heures calmes ; exemples.
- **Scanner intégré `durcissement`** (21 règles DUR001 à DUR021, sans dépendance) : debug en production, CORS ouvert, cookies, SQL construit, HTML brut, hachage faible, fichiers exposés, téléversement sans limite, en-têtes et HSTS, limite de requêtes, routes admin, CSRF, variables d'environnement, paquets inutilisés, `.env` suivi par Git ou passé dans l'historique, secrets dans l'historique Git (valeurs masquées). Les règles de secret bloquent la porte.
- **Scanner `gitleaks-historique`** : gitleaks lit aussi tout l'historique Git (local ou via Docker).
- **Commande `/securiser`** (`/harden` en anglais) et guide des 26 points `docs/CHECKLIST-SECURITE.md` / `docs/SECURITY-CHECKLIST.md` : chaque point relié à un agent, une skill, un contrôle automatique et un test qui prouve la protection ; constat en lecture seule, corrections après accord.
- **Audit de démonstration** `examples/mini-boutique/AUDIT-SECURITE.md` : 6 failles trouvées et corrigées, dont une élevée (simulateur de paiement utilisable en production), avec 5 tests de protection.
- 18 cas de déclenchement (français et anglais) et 4 tests du kit.

### Corrigé
- Mini boutique : refus du simulateur et `AGREGATEUR` obligatoire en production, limite de requêtes (429), alerte sur signature de notification invalide, JSON obligatoire pour créer une commande (415), en-têtes de sécurité et HSTS sur toutes les réponses, `.env.example` et `.gitignore`.
- La configuration de gitleaks (`--no-git`) ne lisait pas l'historique Git : ajout du passage dédié.

## [4.7.0] — 2026-12-19
E-mails transactionnels.

### Ajouté
- Skill `emails-transactionnels` (français et anglais) : différence avec le marketing, exigences de Gmail, Yahoo et Microsoft (SPF, DKIM, DMARC alignés, vérifiées le 19 décembre 2026), architecture serveur avec file d'envoi, idempotence, rebonds et plaintes, sécurité des liens et des codes (jeton cryptographique haché, usage unique, expiration, adresse de base fixe, pas d'énumération des comptes), contenu lisible et accessible, tests locaux avec Mailpit. Références : délivrabilité et DNS, catalogue des e-mails avec code d'exemple et modèle HTML, fournisseurs et outils. Rattachée à `developpeur-backend-api`, `redacteur-ux` et `api-security-auditor`.
- Scanner intégré `emails` lancé par `node .kit/kit.mjs scan` : MAIL001 clé d'envoi dans le code client et MAIL002 clé dans une variable publique (bloquants), MAIL003 lien construit depuis l'en-tête Host, MAIL004 énumération des comptes, MAIL005 jeton non cryptographique (indices à confirmer).
- 2 tests (scanner e-mails, blocage par la porte).

### Corrigé
- **Garde-fou inactif quand le projet est ouvert par un lien symbolique** (cas courant sous macOS, où `/tmp` et `/var` en sont) : `guard.mjs` ne reconnaissait pas qu'il était lancé directement et laissait tout passer, y compris Strix et les écritures des agents en lecture seule. Les chemins sont désormais comparés après résolution des liens. Même correction pour `contraste.mjs`, `panel-utilisateurs.mjs` (qui échouait aussi sous Windows) et l'application d'exemple. Trouvé par la première exécution de l'intégration continue sur macOS ; test de non-régression ajouté.

## [4.6.0] — 2026-12-19
Application d'exemple, comportement des utilisateurs et tests d'expérience automatiques.

### Ajouté
- **Application d'exemple** `examples/mini-boutique` (sans dépendance) : boutique avec paiement via un simulateur d'agrégateur (montant calculé par le serveur, notification signée et relue, idempotence), 7 tests, exercice « casser exprès » documenté en français et en anglais.
- **Skill `comportement-utilisateurs`** (français et anglais) : ce que les utilisateurs aiment et ce qui les fait partir, transformé en exigences vérifiables ; principes psychologiques et seuils ; liste de contrôle des motifs trompeurs ; sources (livres, sites, vidéos) vérifiées le 19 décembre 2026.
- **Skill `tests-experience-automatiques`** (français et anglais) : scanner d'expérience, modèle Playwright de parcours par profil d'utilisateur, script `panel-utilisateurs.mjs` (cartes profil × tâche déterministes, consignes pour sous-agents, vérification et bilan).
- **Agent `testeur-experience`** et commande `/tester-experience` (`/test-experience` en anglais). L'orchestrateur, `/implementer` et `/livrer` le lancent automatiquement après la création ou la modification d'une app, d'un écran, d'un parcours ou d'un paiement.
- **Commande `node .kit/kit.mjs ux`** : scanner d'expérience intégré, sans dépendance (10 règles : zoom bloqué, viewport, langue, texte alternatif, libellés, formulaire long, notification à l'ouverture, case précochée, fausse urgence, culpabilisation) ; `--strict` renvoie 1 en cas de constat bloquant.
- Skills tierces `founder-consumer` (panel de 100 acheteurs simulés) et `founder-pricing` (fourchette de prix Van Westendorp) de [founder-skill](https://github.com/Jakeschincariol/founder-skill) par Jake Schincariol, MIT, intégrées sans modification (commit `fd9385b`).
- **Plugin Claude Code** : `.claude-plugin/plugin.json` et `marketplace.json`, générés par `kit build` ; installation par `/plugin install kit-vibe-agentique --marketplace Chouchoula/kit-vibe-agentique`. Validé avec `claude plugin validate` (Claude Code 2.1.353) et installé avec succès ; le hook du plugin applique le garde-fou même dans un projet sans le kit.
- Image de partage `docs/assets/social-preview.png` (1280 × 640) pour GitHub.
- 4 tests (scanner d'expérience, panel, agent et skills tierces, application d'exemple).
- L'application d'exemple embarque les 7 parcours Playwright par profil (`npm run test:ux`, facultatif), vérifiés avec Playwright 1.66.1 et Chrome.

### Corrigé
- Modèle Playwright : un appareil complet (`devices['Pixel 7']`) ne peut pas être utilisé dans un groupe de tests ; le type de navigateur est retiré.
- Application d'exemple : icône ajoutée (le `favicon.ico` manquant provoquait une erreur 404 détectée par les parcours).
- Scanner de paiements : reconnaît les noms français (`creerPaiement`, montant lu dans `demande.montant`) et les intégrations génériques (« agrégateur », « mobile money »), qui échappaient à PAY004.

## [4.5.0] — 2026-12-19
Paiements dans le monde entier via agrégateurs, garde-fou étendu à Copilot, scanners sans installation.

### Ajouté
- Skill `paiements-agregateurs` (français et anglais) : uniquement des agrégateurs (Stripe, Adyen, PayPal, Checkout.com, Flutterwave, Paystack, pawaPay, CinetPay, dLocal, Antom/Alipay+, Razorpay, Xendit, Mercado Pago, Mollie…), jamais d'opérateur intégré en direct ; architecture serveur, 10 règles de sécurité, mobile money asynchrone, achats intégrés des stores. Références : agrégateurs par région (vérifiés le 19 décembre 2026), vérification des notifications par agrégateur, règles App Store et Google Play. Rattachée à `developpeur-backend-api`, `developpeur-frontend-mobile` et `api-security-auditor`.
- Scanner intégré `paiements` lancé par `node .kit/kit.mjs scan` (sans dépendance, rapport SARIF lu par la porte) : PAY001 clé secrète dans le code client et PAY002 secret dans une variable publique (bloquants), PAY003 notification sans vérification, PAY004 montant fourni par le client, PAY005 absence d'idempotence (indices à confirmer).
- Copilot : hook de dépôt `.github/hooks/kit-guard.json` (installé par `init`) et hooks propres aux agents en lecture seule dans `.github/agents/*.agent.md`. Le hook lit les deux formats d'entrée de Copilot et répond par une décision JSON `deny`. Un agent Copilot en lecture seule ne peut plus lancer Strix, écrire un fichier ou modifier Git.
- `kit scan` utilise l'image Docker officielle d'un scanner absent (projet monté en lecture seule, gitleaks sans réseau) ; `--docker`, `--no-docker`, images épinglables par `KIT_IMAGE_*`. `doctor` l'indique.
- La porte signale aussi les constats ouverts qui ne bloquent pas au niveau choisi.
- 5 tests (hooks Copilot, images Docker, scanner de paiements, blocage par la porte).

## [4.4.0] — 2026-12-19
Version anglaise complète du kit, et paquet npm prêt à publier.

### Paquet npm
- `npx kit-vibe-agentique init [--lang en]` : installation en une commande. Sans dossier, `init` équipe le dossier courant.
- Installé par npm, le kit ne réécrit plus son propre dossier s'il est déjà synchronisé (installation globale en lecture seule possible).
- `files` complété (CHANGELOG, README.fr), description anglaise, `prepublishOnly` qui lance build, validate et tests.
- Guide `docs/PUBLISHING.md` (publication avec le compte npm de l'utilisateur, versions suivantes, publication de confiance depuis GitHub).
- 2 tests (installation dans le dossier courant, contenu du paquet).

### Démo animée
- `docs/assets/demo.gif` (anglais) et `docs/assets/demo-fr.gif` (français) en tête des README : le hook refuse `cat .env` et `git push --force`, la porte bloque `git push` à cause d'une clé Stripe enregistrée dans le code, puis s'ouvre une fois la clé révoquée. Vraie sortie du kit, rejouée par `docs/demo/run-demo.py` et dessinée par `docs/demo/render-gif.py` (Pillow), régénérable.
- Messages du hook, de la porte de sécurité et de l'installation dans la langue du projet (`kit.config.json`) ; libellés anglais des niveaux (Essential, Hardened, Critical).
- `FORCE_COLOR` active les couleurs du CLI hors terminal (CI, captures).

### Corrigé (révélé par la démo)
- Le hook ne reconnaissait pas `cat .env` comme lecture d'un fichier `.env` : la commande n'était bloquée que par hasard, par la règle sur `env`, avec un message faux. Les deux règles sont corrigées (`cat .env`, `cat ./.env`, `less .env.production` bloqués pour la bonne raison ; `cat README.env.md` ou `--env prod` permis) et couvertes par un test.

### Ajouté
- `.kit/i18n/en/` : traduction anglaise des 25 agents, des 15 commandes (noms anglais : `/start`, `/plan`, `/implement`, `/review`, `/ship`, `/status`, `/security-audit`, `/fix-security`, `/design-critique`, `/polish`, `/test-skills`, `/improve-agent`…), des 40 skills du kit (et de leurs fichiers `references/`), d'`AGENTS.md`, de `CLAUDE.md` et des 37 cas de déclenchement. Les identifiants des agents et des skills sont identiques dans les deux langues.
- Option `--lang fr|en` pour `kit init`, `install.sh` et `install.ps1` (`-Lang`). Le choix est mémorisé dans `kit.config.json` et conservé par `--update`.
- Pied de page commun des agents (règles, fin de réponse obligatoire) généré dans la langue choisie.
- `validate` vérifie dans le dépôt du kit que chaque agent, commande, skill, référence et cas de test existe en anglais avec les mêmes réglages (catégorie, accès, skills, agent lié, `$ARGUMENTS`).
- 3 tests (installation anglaise de bout en bout, conservation des fichiers de l'utilisateur, complétude des traductions).

### Corrigé
- `kit build` lancé dans un projet supprimait tout le contenu de `.claude/agents`, `.claude/commands`, `.github/agents`, `.github/prompts`, `.codex/agents` et `.claude/skills`, y compris les agents et commandes créés par l'utilisateur. Seuls les fichiers portant la marque « Fichier généré » / « Generated from » (et les skills du kit) sont désormais remplacés.
- `validate` reconnaît aussi « Use for / before / after / during / only » comme indication de quand utiliser une skill.

## [4.3.1] — 2026-12-18
Corrections du verrou Strix après relecture.

### Corrigé
- Contournements fermés : Strix est maintenant détecté derrière `sudo`, `env`, `timeout`, `nohup`, `pipx run strix-agent`, `uvx`, `python -m strix`, un chemin absolu et un sous-shell `sh -c "…"`.
- Faux positifs supprimés : seule la position de commande compte (`grep strix`, `ls strix_runs` ou la lecture d'une skill Strix ne sont plus bloqués) ; le contrôle des identifiants dans `--instruction` repère des valeurs (`password: …`, `email / motdepasse`, jeton Bearer, clés `sk-`, `ghp_`, `AKIA…`, JWT) et non les mots du sujet (« tester la réinitialisation du mot de passe » reste permis).
- Codex et Copilot n'ont pas de hook : nouvelle commande `node .kit/kit.mjs strix -- <arguments>` qui applique les mêmes contrôles avant de lancer Strix, utilisée par `dast-pentest-auditor` sur les trois plateformes.
- `strix_runs/` (preuves d'exploitation) et `.strix/` (instructions avec comptes de test) ajoutés au `.gitignore` du kit et des projets installés.
- `validate` n'exige plus `README.md` ni `LICENSE` dans les projets des utilisateurs (seulement dans le dépôt du kit).

### Ajouté
- `doctor` signale Strix et Docker (facultatifs, jamais lancés automatiquement).
- 2 tests (contournements et faux positifs, commande `kit strix` de bout en bout avec un faux binaire).
- `install.sh` : constructions `A && B || C` remplacées par des `if` (shellcheck sans aucune remarque).

## [4.3.0] — 2026-12-18
Intégration de Strix (tests d'intrusion par agents IA) sous verrou d'autorisation, et méthodes d'analyse de sécurité renforcées. Sources : `docs/SOURCES-APPRENTISSAGE.md`.

### Ajouté
- 9 skills publiques de Strix (usestrix, Apache-2.0, commit `352d8da`) intégrées sans modification avec leur licence ; manifeste `.kit/vendor.json` et `THIRD_PARTY_NOTICES.md` à jour.
- Verrou Strix dans le hook `guard.mjs` : refus sans autorisation valide du profil (actif, périmètre, approbateur, date non dépassée, environnement autre que production), cibles hors `scope`, absence de `-n` ou de `--max-budget`, identifiants dans la commande, paiement (`strix cloud billing`), création de jetons et envoi du code source sans revue. L'analyse du code exige `"code"` dans `scope` et n'est jamais lancée par un agent en lecture seule (montage en écriture).
- Commande `node .kit/kit.mjs strix-import` : copie le SARIF du dernier run vers `security/reports/strix.sarif`, refuse un run incomplet sauf `--partiel`. Les failles Strix comptent comme confirmées dans la porte.
- Référence `calibration-et-cloture.md` (skill `security-audit-reporting`) : trois états de clôture, plaidoyer de l'autre camp, grille de gravité, liste de contrôle élevé/critique.
- Référence `verification-des-correctifs.md` (skill `security-findings-remediation`) : invariant, inventaire de couverture, cinq portes de vérification.
- Skill `securite-par-technologie` : points de contrôle Supabase, Firebase, NestJS et Next.js, rattachée aux auditeurs base de données, API et SAST.
- 6 cas de déclenchement et 4 tests (verrou Strix, import SARIF, intégrité des skills tierces).

### Modifié
- `dast-pentest-auditor` : procédure Strix (vérification, cibles web, lecture des rapports et de `run.json`, import, retest).
- `security-remediator` : skill `fix-security-vulnerabilities-with-strix`.
- La porte ignore les résultats SARIF dont le `kind` n'est pas `fail` (couverture, revue).
- `validate` avertit quand un constat `false_positive` n'a pas de champ `controle`.
- `.claude/settings.json` : confirmation demandée avant toute commande `strix cloud`.

## [4.2.0] — 2026-12-18
Améliorations tirées de 9 vidéos (Anthropic, Steve Schoger, Kole Jain, Laws of UX, uxpeak) et de 4 leçons Claude Academy. Sources : `docs/SOURCES-APPRENTISSAGE.md`.

### Ajouté
- Section « Fin de réponse » obligatoire pour les 25 agents : obstacles rencontrés, non vérifié, prochaine étape.
- Descriptions d'agents qui précisent ce que l'agent principal doit leur transmettre.
- Règle de décision et anti-modèles de délégation dans `orchestrateur`.
- Script `design-ui-fondamentaux/scripts/contraste.mjs` : contraste WCAG exact et couleur conforme la plus proche.
- Fichier de référence `recettes-visuelles.md` (couleur, typographie, formulaires, boutons, ombres, images, tableaux, mode sombre).
- Skill `evaluation-agents-skills`, tests de déclenchement `.kit/evals/declenchement.json`, commandes `/tester-skills` et `/ameliorer-agent`.
- Validateur : descriptions sans « quand l'utiliser », descriptions trop proches, scripts non exécutables, tests de déclenchement invalides.

### Modifié
- `prompt-context-engineering` réécrite : quand créer un agent, format de sortie, obstacles, outils limités, chargement progressif, scripts comme outils.
- `design-mobile-app` : barre de navigation du bas, une tâche par écran, feuilles du bas, gestes, deux types d'états vides.
- `design-ux-utilisabilite` : 11 lois de l'UX supplémentaires et signifiants.
- `design-critique-audit`, `design-system-tokens`, `accessibilite-ux`, `qa-test` enrichis.

## [4.1.0] — 2026-12-18
Équipe design et skills de design de référence.

### Ajouté
- Équipe design (6 agents) : `directeur-artistique`, `designer-ux`, `designer-ui`, `designer-mobile`, `redacteur-ux`, `auditeur-design` (lecture seule).
- 8 skills design originales : `design-ui-fondamentaux`, `design-ux-utilisabilite`, `design-mobile-app`, `design-web-landing`, `design-system-tokens`, `design-critique-audit`, `ux-writing-microcopy`, `motion-micro-interactions`.
- 4 skills tierces intégrées sans modification, licences conservées : Impeccable (Apache-2.0), UI UX Pro Max (MIT), frontend-design d'Anthropic (Apache-2.0), web-design-guidelines de Vercel (MIT). Versions figées dans `.kit/vendor.json`, notices dans `THIRD_PARTY_NOTICES.md`.
- Variantes Claude Code de skills tierces (`.kit/overrides/claude-skills`), utilisées automatiquement par `build`.
- Commandes `/design`, `/design-system`, `/polir`, `/critique-design`.
- `docs/DESIGN-RESSOURCES.md` : livres, chaînes et référentiels recommandés.

### Modifié
- `orchestrateur` route le travail visuel vers l'équipe design et fait noter les interfaces par `auditeur-design`.
- Le lecteur d'en-têtes YAML accepte les objets imbriqués et les textes multilignes (skills tierces).
- `validate` exige une licence pour chaque skill tierce déclarée.

## [4.0.0] — 2026-12-18
Refonte complète : source unique, sécurité réellement appliquée, multi-plateforme.

### Ajouté
- CLI sans dépendance `.kit/kit.mjs` (« Agent Command Center ») : `status`, `doctor`, `init`, `security`, `scan`, `gate`, `build`, `validate`.
- Source unique des agents (`.kit/agents/`) et des commandes (`.kit/commands/`), générées vers Claude Code, Codex et GitHub Copilot.
- Porte de livraison sécurité : lecture de `security/findings.json` et des rapports SARIF, règles par niveau, exceptions approuvées et datées.
- Hook Claude Code `.kit/hooks/guard.mjs` : refus des commandes destructrices et de la lecture de secrets, porte de sécurité avant `git push` / publication / déploiement, mode lecture seule pour les agents d'audit.
- `.claude/settings.json` : lecture des `.env` et clés interdite, `git push --force` refusé, actions sensibles soumises à confirmation.
- Workflow `kit-security-gate.yml` (Gitleaks, Semgrep, OSV-Scanner, porte) installé dans les projets.
- 9 commandes : `/demarrer`, `/planifier`, `/implementer`, `/revue`, `/debug`, `/audit-securite`, `/corriger-securite`, `/livrer`, `/statut`.
- 5 skills : `conception-api`, `accessibilite-ux`, `performance-optimisation`, `observabilite`, `migration-donnees`.
- Modèle de rapport d'audit, exemple de `findings.json`, exemple de rapport.
- Installateurs `install.sh` (macOS, Linux, Git Bash) et `install.ps1` (Windows) avec installation dans un projet sans écrasement ; `verify` et `update` pour les deux systèmes.
- CI du kit (Linux, macOS, Windows ; Node 18, 20, 22) et 20 tests automatiques.
- README anglais et français, licence MIT, guide de contribution, politique de sécurité, modèles d'issues et de pull request.

### Modifié
- Les 19 agents ont désormais chacun leur mission, leur méthode, leur livrable et leurs limites (les 10 agents sécurité partageaient auparavant le même texte).
- Les agents d'audit et de revue sont réellement en lecture seule : liste d'outils Claude Code, `disallowedTools`, `sandbox_mode = "read-only"` pour Codex, outils restreints pour Copilot.
- Les 25 skills existantes ont été réécrites et enrichies.
- Connect Tool devient facultatif (`--with-connect-tool`) : refuser uv ou OpenCLI n'empêche plus l'installation.
- Le profil sécurité inclut l'autorisation de tests actifs structurée (environnement, périmètre, approbateur, expiration) et les contrôles requis par niveau.

### Corrigé
- Les 12 skills sécurité n'avaient pas d'en-tête YAML `name`/`description` et n'étaient pas détectées.
- Claude Code ne lit pas `.agents/skills` : les skills sont maintenant copiées dans `.claude/skills`.
- `verify.ps1` commençait par un caractère `\` parasite ; la variable `$profile` masquait la variable automatique PowerShell.
- `install.ps1` : `Has 'winget' -and (Ask …)` passait `-and` comme argument à la fonction.
- L'installateur annonçait « 13 Skills » ; l'inventaire ne listait ni les agents ni les skills sécurité.
- `install.sh` ne fonctionnait pas sans PowerShell (macOS, Linux).

### Supprimé
- `security/set-security-level.ps1` et `security/check-security-tools.ps1`, remplacés par `node .kit/kit.mjs security` et `node .kit/kit.mjs doctor`.
- `docs/INVENTORY.txt`, remplacé par `docs/INVENTORY.md` généré automatiquement.

## [3.0.0] — 2026-12-18
- Version initiale « Agent Command Center » : skills de développement et de sécurité, profils d'agents pour trois outils, intégration Connect Tool.
