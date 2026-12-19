---
description: "Transformer une idée en spécification testable puis en plan d'implémentation découpé, sans écrire de code."
argument-hint: "<fonctionnalité ou besoin>"
---
<!-- Fichier généré depuis .kit/commands/planifier.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Applique la skill `cadrage-produit`, puis `planification-implementation` (et `architecture-logicielle` si le changement est structurant).

Livre, sans modifier de fichier :
1. Le besoin reformulé, le périmètre inclus et exclu.
2. Les user stories et critères d'acceptation (Given/When/Then).
3. Les questions bloquantes (une seule à la fois si une règle métier manque).
4. Le plan en étapes livrables, chacune avec fichiers concernés, tests à écrire, risque et agent responsable.
5. Les points de sécurité à vérifier selon `security/security-profile.json`.

Besoin : $ARGUMENTS
