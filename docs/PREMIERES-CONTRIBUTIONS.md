# Premières contributions

Dix tâches prêtes à prendre, choisies parmi les vrais manques du kit. Chacune est aussi publiée comme ticket sur GitHub ([liste des bons premiers tickets](https://github.com/Chouchoula/kit-vibe-agentique/labels/good%20first%20issue)). Commente le ticket pour le réserver, puis suis [CONTRIBUTING.fr.md](../CONTRIBUTING.fr.md).

Ton idée n'est pas dans la liste ? Ouvre un ticket « Idée » ou « Nouvelle skill » : on en discute avant que tu commences, pour ne pas perdre ton temps.

### 1. Cas de déclenchement pour 7 skills sécurité
Niveau : débutant · étiquettes : `good first issue`, `evals`

Ces skills n'ont aucun cas de déclenchement : `securite-application`, `secure-architecture`, `sast-code-review`, `security-governance-risk`, `security-findings-remediation`, `incident-response-secure-operations`, `dast-and-authorized-pentest`.

À faire : pour chacune, ajouter 2 demandes réalistes dans `.kit/evals/declenchement.json` (format `{"demande": "…", "skill": "…"}`) et leur traduction dans `.kit/i18n/en/evals/declenchement.json`. Lire la `description` de la skill pour écrire des demandes qui la visent clairement, sans ressembler à une autre skill.

Terminé quand : `npm run check` passe, 14 cas ajoutés dans chaque langue.

### 2. Cas de déclenchement pour les skills de développement
Niveau : débutant · étiquettes : `good first issue`, `evals`

`documentation-technique` et `implementation-incrementale` n'ont aucun cas ; `architecture-logicielle`, `conception-api`, `debug-systematique`, `deploiement-exploitation`, `migration-donnees`, `performance-optimisation`, `revue-code`, `tests-qualite`, `git-livraison` n'en ont qu'un.

À faire : amener chacune à au moins 2 cas, en français et en anglais (mêmes fichiers que le ticket des skills sécurité).

### 3. Scanner : CORS ouvert en Python (Flask-CORS, FastAPI)
Niveau : débutant · étiquettes : `good first issue`, `scanner`

La règle DUR002 (`.kit/lib/durcissement-scan.mjs`) repère le CORS trop ouvert en JavaScript et Django, pas avec Flask-CORS (`CORS(app, origins="*", supports_credentials=True)`) ni FastAPI (`CORSMiddleware`, `allow_origins=["*"]` avec `allow_credentials=True`).

À faire : étendre DUR002, ajouter un exemple qui la déclenche et un exemple correct (liste d'origines) dans `tests/kit.test.mjs`. La règle ne doit se déclencher ni sur le kit ni sur `examples/mini-boutique`.

### 4. Scanner : téléversement sans limite en Python
Niveau : débutant · étiquettes : `good first issue`, `scanner`

La règle DUR009 ne connaît que multer, formidable et busboy (Node). Ajouter : Flask sans `MAX_CONTENT_LENGTH` quand `request.files` est utilisé, et FastAPI `UploadFile` lu entièrement (`await file.read()`) sans contrôle de taille.

À faire : étendre DUR009, avec un test « mauvais » et un test « bon » par cas. Voir la skill `televersement-fichiers`.

### 5. Traduire le README en portugais ou en espagnol
Niveau : débutant · étiquettes : `good first issue`, `traduction`

Beaucoup d'utilisateurs potentiels parlent portugais (Angola, Mozambique, Brésil) ou espagnol. Créer `README.pt.md` ou `README.es.md` à partir de `README.md`, et ajouter un lien vers lui en haut de `README.md` et `README.fr.md`, à côté du lien de langue existant. Une langue par pull request ; traduction relue par un locuteur si possible (pas une traduction automatique brute).

### 6. GIF de démonstration de /securiser
Niveau : débutant · étiquettes : `good first issue`, `documentation`

Le dossier `docs/demo` contient les scripts qui ont produit le GIF du blocage de sécurité. Produire de la même façon un GIF court de `node .kit/kit.mjs scan` puis `gate` sur une copie de `examples/mini-boutique` où une faille est remise (par exemple retirer la limite de requêtes), en français et en anglais, et l'ajouter à `docs/assets` et aux README.

### 7. Nouvelle skill : application hors ligne d'abord
Niveau : intermédiaire · étiquettes : `help wanted`, `skill`

Beaucoup d'applications sont utilisées avec un réseau lent ou coupé. Skill à créer avec `node .kit/kit.mjs new skill hors-ligne-d-abord` : stockage local (IndexedDB, SQLite), file d'actions en attente, synchronisation et résolution des conflits, service worker, affichage de l'état réseau, tests en mode avion. La rattacher à `developpeur-frontend-mobile` et `designer-mobile`, avec au moins 2 cas de déclenchement par langue. Sources datées.

### 8. Nouvelle skill : internationalisation des applications
Niveau : intermédiaire · étiquettes : `help wanted`, `skill`

Skill à créer avec `node .kit/kit.mjs new skill internationalisation` : fichiers de traduction, pluriels (ICU), formats de dates, nombres et devises (dont le franc CFA, XAF et XOF), langues de droite à gauche, textes qui s'allongent, choix de la langue, tests. La rattacher à `developpeur-frontend-mobile` et `redacteur-ux`.

### 9. Deuxième application d'exemple : API avec comptes utilisateurs
Niveau : intermédiaire · étiquettes : `help wanted`, `exemple`

Créer `examples/mini-comptes` : petite API sans dépendance (ou avec le moins possible) qui applique la skill `authentification-comptes` — inscription, connexion, session sûre, limitation des tentatives, mot de passe oublié avec jeton qui expire, route admin verrouillée — avec ses tests et un rapport `/securiser` comme `examples/mini-boutique/AUDIT-SECURITE.md`. Le scanner `durcissement` doit y trouver 0 indice.

### 10. CI : analyser les scripts PowerShell
Niveau : débutant · étiquettes : `good first issue`, `ci`

Le job « Lint des scripts d'installation » de `.github/workflows/ci.yml` vérifie seulement que `install.ps1`, `update.ps1` et `verify.ps1` se lisent sans erreur de syntaxe. Ajouter une analyse PSScriptAnalyzer (`Invoke-ScriptAnalyzer`, sévérité Warning et Error) sur ces trois fichiers et corriger ce qu'elle signale.
