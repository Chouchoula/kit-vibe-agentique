---
name: tests-qualite
description: Concevoir et écrire des tests utiles (unitaires, intégration, bout en bout), choisir le bon niveau, rendre les tests déterministes et rapporter des résultats exacts. À utiliser pour toute vérification de comportement ou correction de bug.
---

# Tests et qualité

## Objectif
Prouver le comportement et empêcher les régressions. Un test qui ne peut pas échouer ne prouve rien.

## Pyramide pragmatique
| Niveau | Pour quoi | Exemples d'outils |
|---|---|---|
| Unitaire | logique pure, calculs, validation | Vitest, Jest, pytest, JUnit, PHPUnit |
| Intégration | base de données, API, file de messages | Supertest, Testcontainers, pytest + base de test |
| Bout en bout | 3 à 10 parcours critiques | Playwright, Cypress, Detox, Maestro |
| Statique | types, lint, formatage | TypeScript, ESLint, Ruff, mypy |

## Matrice de cas
Pour chaque comportement : cas nominal, limites (0, 1, maximum, vide, unicode, fuseaux horaires, arrondis), erreurs (entrée invalide, service indisponible, délai dépassé), **autorisation** (anonyme, autre utilisateur, rôle insuffisant), concurrence et rejeu (double clic, webhook reçu deux fois).

## Règles d'écriture
- Un test = un comportement, nom explicite : `refuse l'annulation d'une commande d'un autre client`.
- Structure Arrange / Act / Assert.
- Teste le comportement observable, pas l'implémentation interne.
- Déterminisme : horloge simulée, graines aléatoires fixées, pas d'appel réseau externe réel, données isolées par test.
- Mocks seulement aux frontières (fournisseurs externes), pas sur le code que l'on teste.
- Pour un bug : écrire le test qui reproduit l'échec **avant** la correction.

## Vérifier que les tests protègent
Casse volontairement la logique (inverse une condition) et vérifie qu'au moins un test échoue, puis annule la modification.

## Rapport
- Commande exacte exécutée.
- Résultat réel : nombre de tests, réussites, échecs, ignorés, durée.
- Tests instables observés.
- Ce qui n'a pas été testé et pourquoi.

## Interdits
Désactiver, supprimer ou affaiblir un test en échec sans accord ; annoncer « tous les tests passent » sans les avoir exécutés.
