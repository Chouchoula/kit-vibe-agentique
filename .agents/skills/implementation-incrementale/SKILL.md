---
name: implementation-incrementale
description: Implémenter par petites étapes vérifiées (test, code minimal, vérification, commit logique) en respectant le style du dépôt et en préservant les changements existants. À utiliser pour écrire ou modifier du code applicatif.
---

# Implémentation incrémentale

## Objectif
Avancer par pas sûrs : à chaque étape le code compile, les tests passent et le changement est compréhensible.

## Boucle de travail
1. **Comprendre** : lis le code concerné et ses appelants, les tests existants, les conventions (nommage, gestion d'erreurs, structure).
2. **État initial** : lance les tests ciblés pour savoir ce qui passe déjà. Note les échecs préexistants pour ne pas te les attribuer.
3. **Test d'abord** quand c'est possible : un test qui décrit le comportement attendu et échoue.
4. **Code minimal** pour faire passer le test, dans le style du fichier.
5. **Vérifier** : tests ciblés, puis lint et types.
6. **Nettoyer** : supprime le code mort introduit, nomme correctement, sans refactoriser au-delà du besoin.
7. **Point d'étape** : résume le diff ; propose un commit logique (un objectif par commit).
8. Recommence pour l'étape suivante.

## Bonnes pratiques
- Préserve les modifications non commitées de l'utilisateur : vérifie `git status` avant de commencer et ne réécris pas ses fichiers.
- Modifie le moins de fichiers possible ; évite les reformatages massifs qui noient le diff.
- Gère explicitement les erreurs et les cas limites (valeurs nulles, listes vides, délais réseau).
- Pas de secret, d'URL de production ni d'identifiant en dur.
- Ajoute une dépendance seulement si elle est justifiée (maintenance, taille, licence, vulnérabilités).
- Laisse des commentaires sur le *pourquoi*, pas sur le *quoi*.

## Quand s'arrêter et demander
- Un test existant échoue pour une raison inconnue.
- La tâche demande de modifier un contrat public, une migration appliquée ou un fichier de sécurité.
- Deux interprétations raisonnables du besoin mènent à des codes différents.

## Compte rendu
Fichiers modifiés, tests ajoutés, commandes exécutées et résultats exacts, points non vérifiés.
