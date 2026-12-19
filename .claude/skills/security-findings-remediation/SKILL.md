---
name: security-findings-remediation
description: Corriger des vulnérabilités confirmées de façon sûre - priorisation, correctif de la cause racine, test de non-régression, rotation des secrets, mise à jour de dépendances, suivi du statut et exceptions approuvées par un humain. À utiliser après un audit, avec l'accord de l'utilisateur.
---

# Remédiation des constats de sécurité

## Préalables
- Accord explicite de l'utilisateur sur la liste des constats à corriger.
- Constats lus dans `security/findings.json` avec leur preuve et leur retest.
- Tests existants lancés : état de départ connu.

## Ordre de traitement
1. Secrets exposés (révocation humaine en parallèle).
2. Critiques confirmés.
3. Élevés confirmés.
4. Moyens, puis faibles.
Un constat à la fois, un commit par constat : `security(orders): filtrer les commandes par propriétaire (SEC-001)`.

## Correctifs types (cause racine)
| Problème | Correctif durable | À éviter |
|---|---|---|
| IDOR / BOLA | filtre par propriétaire ou locataire + politique centralisée | vérification seulement côté interface |
| Injection SQL | requête paramétrée, ORM sans méthode « unsafe » | échappement manuel, liste noire de caractères |
| XSS | échappement contextuel, assainissement (DOMPurify), CSP | suppression des chevrons |
| Affectation de masse | DTO avec liste blanche de champs | suppression ponctuelle d'un champ |
| Secret dans le code | variable d'environnement + gestionnaire + **révocation** | simple suppression de la ligne |
| Dépendance vulnérable | version corrigée minimale, lockfile régénéré | ignorer l'alerte |
| Absence de limite de débit | limiteur sur la route + suivi des échecs | délai artificiel côté client |
| JWT faible | algorithme imposé, expiration courte, rotation | allonger la durée de vie |

## Procédure par constat
1. Écrire le test qui démontre la faille (il échoue sur le code actuel).
2. Appliquer le correctif minimal sur la cause.
3. Lancer le test, puis la suite complète, le lint et les types.
4. Relancer l'outil d'analyse concerné si disponible (`node .kit/kit.mjs scan`).
5. Mettre à jour `security/findings.json` : `status: "fixed"`, référence du commit, date, méthode de retest.
6. Chercher les mêmes motifs ailleurs dans le code (une cause racine touche souvent plusieurs endroits).

## Quand on ne peut pas corriger tout de suite
Proposer une exception que **seul un humain** valide : approbateur, justification, mesures compensatoires, date d'expiration. Passer le statut à `accepted` uniquement après cette validation.

## Vérifier le correctif
Avant de passer un constat à `fixed`, applique `references/verification-des-correctifs.md` : invariant en une phrase, inventaire de tous les chemins concernés, cinq portes de vérification (applicabilité, fermeture, couverture, comportement conservé, vérifications du dépôt) et section « ce que l'exploitant doit faire ». Pour un constat Strix, le retest consiste à relancer Strix sur la même cible (autorisation valide requise).

## Règles
Ne pas élargir le périmètre (pas de refactorisation opportuniste). Ne pas marquer un constat `false_positive` ou `accepted` de sa propre initiative. Ne pas pousser ni déployer.
