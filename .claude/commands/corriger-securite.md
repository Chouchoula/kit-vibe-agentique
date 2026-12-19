---
description: "Corriger les constats de sécurité validés de security/findings.json, un par un, avec test de non-régression et mise à jour du statut."
argument-hint: "[identifiants des constats, ex. SEC-001 SEC-004]"
---
<!-- Fichier généré depuis .kit/commands/corriger-securite.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `security-remediator`.
Traite uniquement les constats indiqués (ou, à défaut, propose-moi la liste des constats `confirmed` par ordre de priorité et attends mon choix).
Pour chacun : correctif minimal, test qui échoue avant et passe après, tests complets, statut `fixed` dans `security/findings.json`.
Liste à la fin les actions qui me reviennent (révocation de secrets, configuration chez un fournisseur).

Constats : $ARGUMENTS
