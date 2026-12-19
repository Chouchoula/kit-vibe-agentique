---
description: "Passer l'application au crible des 26 points de sécurité (authentification, secrets, base, HTTPS, mots de passe, formulaires, XSS, journaux, admin, SQL, variables, limites, CORS, en-têtes, cookies, CSRF, liens de réinitialisation, fichiers, paiements, debug, dépendances, paquets inutiles, fichiers exposés, historique Git), puis rapport des failles, corrections après accord et tests qui prouvent les protections."
argument-hint: "[périmètre : dossier, application ou vide pour tout le dépôt]"
---
<!-- Fichier généré depuis .kit/commands/securiser.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `auditeur-securite`. Suis `docs/CHECKLIST-SECURITE.md` (les 26 points, l'agent et la skill de chacun).

**Phase 1 — Constat (lecture seule)**
1. Lis `security/security-profile.json` : niveau, autorisation de tests actifs (portée, environnement, approuvé par, expiration).
2. `node .kit/kit.mjs doctor`, puis `node .kit/kit.mjs scan` : scanners intégrés `paiements`, `emails`, `durcissement` (règles DUR001 à DUR021, historique Git compris) et, s'ils sont installés ou si Docker tourne, gitleaks (fichiers et historique), semgrep, osv-scanner, trivy. Dis clairement quels scanners n'ont pas tourné.
3. Pour chaque point, fais vérifier en lecture seule par l'agent indiqué dans la liste : un indice de scanner est **à confirmer** dans le code ; un point sans contrôle automatique se vérifie à la main, preuve à l'appui (fichier et ligne).
4. Fais consolider par `security-report-auditor` dans `security/findings.json` et `security/reports/SECURISER-<date>.md` : un tableau des 26 points avec le statut **conforme**, **à corriger**, **non applicable** ou **non vérifié** (et pourquoi), la preuve, la sévérité et la correction proposée.
5. Affiche le tableau et **arrête-toi** : demande quelles corrections appliquer.

**Phase 2 — Corrections (après accord explicite)**
6. Fais corriger par `security-remediator`, un constat à la fois, correctif minimal de la cause racine.
7. Pour chaque correction, ajoute un **test qui prouve la protection** (refus 413 d'un fichier trop gros, 429 après trop de tentatives, 403 sur une route admin, en-têtes présents, cookie `HttpOnly; Secure; SameSite`, montant recalculé par le serveur…) et lance la suite de tests du projet.
8. Relance `node .kit/kit.mjs scan` puis `node .kit/kit.mjs gate` ; mets à jour le rapport avec l'avant et l'après, et la liste de ce qui reste à faire par l'utilisateur (révoquer un secret, réglage chez l'hébergeur…).

**Interdits** : aucun test actif (DAST, intrusion, Strix) sans autorisation valide dans le profil ; ne jamais afficher, recopier ni demander un secret ; ne pas pousser, déployer ni réécrire l'historique Git sans accord ; ne jamais écrire que l'application est « sécurisée », « certifiée » ou « conforme » : dire ce qui a été vérifié et ce qui ne l'a pas été.

Périmètre : $ARGUMENTS
