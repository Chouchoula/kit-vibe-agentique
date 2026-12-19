# Instructions de projet pour Claude Code

@AGENTS.md

## Avant de coder
- Découvrir le dépôt et son état Git ; lire les conventions locales et les tests.
- Définir les critères d'acceptation et un plan court.
- Pour un changement risqué ou multi-couche, demander validation avant d'exécuter.

## Outils du kit
- Agents spécialisés : `.claude/agents/` (lecture seule pour la revue et l'audit).
- Skills : `.claude/skills/` (copie de `.agents/skills/`).
- Commandes : `/demarrer`, `/planifier`, `/implementer`, `/revue`, `/debug`, `/audit-securite`, `/corriger-securite`, `/livrer`, `/statut`.
- Tableau de bord : `node .kit/kit.mjs status`. Porte de livraison : `node .kit/kit.mjs gate`.

## Sécurité
Aucune action destructive, en production, de publication ou de déploiement sans autorisation explicite. Le hook `.kit/hooks/guard.mjs` applique la porte de sécurité avant `git push`.

## Spécificités de ce projet
<!-- Compléter : commandes de build/test, conventions, zones sensibles. -->
