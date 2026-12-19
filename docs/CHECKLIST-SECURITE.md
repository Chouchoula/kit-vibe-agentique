# Les 26 points de sécurité — qui vérifie quoi

Commande : `/securiser` (Claude Code, Copilot, OpenCode) ou demander à l'agent `auditeur-securite` de suivre cette liste.
Contrôle automatique : `node .kit/kit.mjs scan` puis `node .kit/kit.mjs gate`. Un indice de scanner reste **à confirmer** par la revue ; un point « revue » n'a pas de contrôle automatique fiable et se vérifie à la main, preuve à l'appui.

| # | Point | Agent | Skill | Contrôle automatique | Revue et test qui prouve la protection |
|---|---|---|---|---|---|
| 1 | Vraie authentification | api-security-auditor | authentification-comptes, api-authentication-authorization | DUR003, DUR006, DUR013 | Solution éprouvée, session vérifiée sur le serveur à chaque requête ; test 401 sans session |
| 2 | Cacher les clés d'API | secrets-auditor | secrets-and-credentials | gitleaks, PAY001-002, MAIL001-002, DUR008, DUR017, DUR018 | Aucune clé secrète dans le code client ni dans une variable publique (`NEXT_PUBLIC_`, `EXPO_PUBLIC_`, `VITE_`) |
| 3 | Sécuriser la base de données | database-security-auditor | database-data-protection | DUR004 | Rôles au moindre privilège, RLS ou règles Firebase actives, base non exposée sur Internet, sauvegardes testées |
| 4 | Imposer HTTPS | security-architect | secure-architecture | DUR011 (HSTS absent, http://) | Redirection HTTP → HTTPS chez l'hébergeur, HSTS ; test de l'en-tête `Strict-Transport-Security` |
| 5 | Hacher les mots de passe | api-security-auditor | authentification-comptes | DUR006 | Argon2id (ou bcrypt coût ≥ 10 sur un ancien système) ; test : le hachage stocké n'est pas le mot de passe |
| 6 | Valider les formulaires côté serveur | sast-auditor | securite-application | semgrep | Schéma de validation (zod, joi, pydantic…) sur chaque route qui reçoit des données ; test : champ invalide → 400 |
| 7 | Protéger des failles XSS | sast-auditor | securite-application | DUR005, semgrep | Échappement par défaut du framework, pas de HTML brut non assaini, CSP ; test avec `<script>` dans un champ |
| 8 | Enregistrer et surveiller les activités suspectes | auditeur-securite | observabilite, incident-response-secure-operations | DUR019 | Journal des échecs de connexion, refus d'accès, signatures invalides, changements de rôle ; alerte sur rafale |
| 9 | Verrouiller les routes admin | api-security-auditor | authentification-comptes, api-authentication-authorization | DUR013 | Middleware commun sur tout le préfixe admin ; tests 401 sans session et 403 sans le rôle |
| 10 | Requêtes paramétrées | sast-auditor | database-data-protection | DUR004, semgrep | Aucune requête construite par concaténation ou interpolation |
| 11 | Vérifier les variables d'environnement | secrets-auditor | secrets-and-credentials, deploiement-exploitation | DUR015 | `.env.example` complet, validation au démarrage (l'application refuse de démarrer s'il manque une variable) |
| 12 | Limite de requêtes | api-security-auditor | api-authentication-authorization | DUR012 | Limite par IP et par compte sur connexion, codes, commandes, envois ; test : 429 au-delà du seuil |
| 13 | Restreindre CORS | api-security-auditor | securite-application | DUR002 | Liste d'origines autorisées, jamais `*` avec cookies ; test : origine inconnue refusée |
| 14 | En-têtes de sécurité | sast-auditor | securite-par-technologie | DUR010 | CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors ; test des en-têtes sur l'API et les pages |
| 15 | Cookies de session sécurisés | api-security-auditor | authentification-comptes | DUR003 | `HttpOnly; Secure; SameSite=Lax`, identifiant renouvelé à la connexion ; test de l'en-tête `Set-Cookie` |
| 16 | Protection CSRF | api-security-auditor | securite-application | DUR014 | Jeton CSRF ou SameSite + vérification du type de contenu JSON ; test : formulaire tiers refusé |
| 17 | Liens de réinitialisation qui expirent | api-security-auditor | emails-transactionnels, authentification-comptes | MAIL003, MAIL004, MAIL005 | Jeton aléatoire haché, usage unique, 15 à 60 min ; tests : refusé après usage et après expiration |
| 18 | Limiter type et taille des fichiers | api-security-auditor | televersement-fichiers | DUR009, DUR007 | Limite de taille, type vérifié sur le contenu, stockage privé ; tests 413 et 415 |
| 19 | Vérifier prix et paiements | api-security-auditor | paiements-agregateurs | PAY001 à PAY005 | Montant calculé par le serveur, notification signée et relue chez l'agrégateur, idempotence ; tests |
| 20 | Désactiver le debug en production | security-architect | deploiement-exploitation | DUR001, DUR007 (cartes de sources) | Messages d'erreur génériques en production, pas de trace renvoyée au client |
| 21 | Mettre à jour les dépendances vulnérables | dependency-auditor | dependency-supply-chain | osv-scanner, trivy | Vulnérabilités atteignables corrigées, fichier de verrouillage commité |
| 22 | Supprimer les paquets inutilisés | dependency-auditor | dependency-supply-chain | DUR016 | Confirmer chaque paquet signalé avant de le retirer (outil dédié : knip, depcheck) |
| 23 | Chercher les fichiers exposés | secrets-auditor | secrets-and-credentials | DUR007, DUR008, trivy | Rien de sensible dans les dossiers servis (sauvegardes, `.git`, `.env`, cartes de sources, clés) |
| 24 | Scanner l'historique Git | secrets-auditor | secrets-and-credentials | gitleaks-historique, DUR020, DUR021 | Tout secret trouvé est **révoqué et remplacé** ; réécrire l'historique ne suffit pas |
| 25 | Audit de sécurité complet | auditeur-securite | security-governance-risk | `scan` + `gate` | `/audit-securite` selon le niveau L1/L2/L3 du profil |
| 26 | Tester les protections et rapporter | security-report-auditor, security-remediator | security-audit-reporting, security-findings-remediation | `gate` | Rapport daté (constats, preuves, corrections, ce qui reste) et tests qui prouvent chaque protection ; tests actifs seulement avec autorisation (`dast-and-authorized-pentest`) |

## Ce que cette liste ne garantit pas
Un passage sans constat veut dire « rien trouvé dans ce qui a été vérifié », pas « application sûre ». Les scanners intégrés lisent des motifs : ils manquent des failles de logique (contrôle d'accès par objet, enchaînements). Pour une application qui manipule de l'argent ou des données sensibles, ajouter la revue humaine et, avec autorisation écrite, un test d'intrusion.
