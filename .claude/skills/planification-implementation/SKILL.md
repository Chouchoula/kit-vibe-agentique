---
name: planification-implementation
description: Découper une fonctionnalité spécifiée en étapes petites, ordonnées, testables et réversibles, avec fichiers concernés, risques et responsables. À utiliser après le cadrage et avant d'écrire du code.
---

# Planification de l'implémentation

## Objectif
Un plan que l'on peut exécuter, vérifier et interrompre à tout moment sans laisser le projet cassé.

## Procédure
1. **Point de départ** : état Git, tests existants (et s'ils passent), commandes de build, conventions du dépôt.
2. **Cartographie** : modules, fichiers et contrats touchés (API, schéma, événements, interface). Utilise la recherche dans le code, pas la mémoire.
3. **Découpage vertical** : préfère des tranches qui apportent chacune une valeur testable (« créer une commande de bout en bout ») plutôt que des couches entières (« tout le backend, puis tout le frontend »).
4. **Ordre** : d'abord ce qui débloque le reste (schéma, contrat d'API), puis la logique, puis l'interface, puis le nettoyage.
5. **Pour chaque étape**, renseigne :
   - objectif et critère de fin ;
   - fichiers modifiés ;
   - test à écrire ou adapter ;
   - commande de vérification ;
   - risque (faible / moyen / élevé) et retour arrière ;
   - agent responsable si plusieurs agents interviennent.
6. **Points de validation humaine** : migrations, changement de contrat public, sécurité, coûts, suppression de données.
7. **Estimation** relative (S, M, L) et dépendances entre étapes.

## Modèle
| # | Étape | Fichiers | Test | Vérification | Risque | Responsable |
|---|---|---|---|---|---|---|
| 1 | Migration : table `orders` | `prisma/schema.prisma`, migration | migration aller/retour | `npx prisma migrate dev` (local) | moyen | ingenieur-base-donnees |
| 2 | Endpoint `POST /orders` | `src/orders/*` | tests d'intégration | `npm test -- orders` | faible | developpeur-backend-api |

## Règles
- Aucune étape ne doit laisser la branche principale non compilable ou avec des tests cassés.
- Une étape qui ne peut pas être testée doit être redécoupée.
- Signale les fonctionnalités qui nécessitent un drapeau de fonctionnalité (feature flag) pour être livrées progressivement.
