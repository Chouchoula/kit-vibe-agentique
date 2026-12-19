# Session type : ajouter l'annulation de commande

Exemple fictif dans Claude Code, sur une API NestJS + application React Native équipée du kit (profil L2).

**1. Découverte** : `/demarrer Ajouter l'annulation de commande pour les clients`
L'agent lit `AGENTS.md`, inspecte le dépôt sans rien modifier, résume la pile (NestJS, Prisma, PostgreSQL, Expo), indique le profil L2 et propose `orchestrateur`, `ingenieur-base-donnees`, `developpeur-backend-api`, `developpeur-frontend-mobile`, `qa-test`.

**2. Plan** : `/planifier annulation de commande`
User stories, critères Given/When/Then (dont « un autre client reçoit 404 »), plan en 4 étapes : migration du statut, endpoint `POST /orders/:id/cancel`, écran mobile, tests de bout en bout. Une question bloquante : « Peut-on annuler une commande déjà expédiée ? » → réponse : non.

**3. Implémentation** : `/implementer`
L'orchestrateur délègue la migration (préparée, non appliquée), l'endpoint avec contrôle de propriété et idempotence du remboursement, puis l'écran. Chaque étape : test d'abord, tests verts, sortie des commandes rapportée.

**4. Revue** : `/revue main`
`reviewer-code` (lecture seule) signale un **Important** : le remboursement n'est pas idempotent si le webhook arrive deux fois. Corrigé avec une clé d'idempotence et un test.

**5. Sécurité** : `/audit-securite src/orders`
L'équipe sécurité confirme l'absence d'IDOR, relève une limite de débit absente (medium). Le rapport est écrit dans `security/reports/AUDIT-2026-12-18.md` ; la porte est ouverte (un avertissement).

**6. Livraison** : `/livrer v1.4.0`
Tests, lint, build et porte verts, `CHANGELOG.md` mis à jour, message de commit proposé. L'agent s'arrête là : le `git push` est fait par l'humain, et le hook aurait refusé un `git push --force`.
