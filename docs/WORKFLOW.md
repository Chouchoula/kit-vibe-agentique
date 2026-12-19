# Workflow recommandé

| Phase | Commande | Agents | Skills |
|---|---|---|---|
| 0. Découverte (lecture seule) | `/demarrer` | — | — |
| 1. Cadrage | `/planifier` | — | `cadrage-produit` |
| 2. Conception | `/planifier` | `architecte` | `architecture-logicielle`, `conception-api`, `planification-implementation` |
| 2 bis. Design | `/design`, `/design-system` | `directeur-artistique`, `designer-ux`, `designer-ui`, `designer-mobile`, `redacteur-ux` | skills `design-*`, `impeccable`, `ui-ux-pro-max` |
| 3. Exécution | `/implementer` | `orchestrateur` + développeurs | `implementation-incrementale` |
| 4. Vérification | `/revue`, `/debug`, `/critique-design`, `/polir` | `qa-test`, `reviewer-code`, `auditeur-design` | `tests-qualite`, `revue-code`, `debug-systematique` |
| 5. Sécurité | `/audit-securite`, `/corriger-securite` | équipe sécurité | skills sécurité |
| 6. Livraison | `/livrer` | `ingenieur-devops` | `git-livraison`, `deploiement-exploitation` |

## Règles qui traversent toutes les phases
- **Découvrir avant d'agir** : branche, état Git, commandes réelles, conventions.
- **Valider le plan** avec l'humain dès qu'il touche à l'authentification, aux paiements, aux migrations ou à la suppression de données.
- **Un seul agent écrit dans un fichier** à un moment donné ; les revues et audits en lecture seule peuvent tourner en parallèle.
- **Revue indépendante** : l'auteur d'un changement ne le relit pas.
- **Porte de sécurité** avant toute livraison : `node .kit/kit.mjs gate`.
- **Accord explicite** pour toute action distante : push, merge, déploiement, publication.

## Cycle d'audit de sécurité
```mermaid
sequenceDiagram
  participant U as Utilisateur
  participant A as auditeur-securite
  participant T as Auditeurs spécialisés
  participant R as security-report-auditor
  participant F as security-remediator
  U->>A: /audit-securite
  A->>A: lit le profil, kit scan
  A->>T: menaces, architecture, SAST, dépendances, secrets, API, base (lecture seule)
  T-->>A: constats avec preuves
  A->>R: consolidation
  R-->>U: findings.json + rapport + résultat de la porte
  U->>F: /corriger-securite SEC-001 (après accord)
  F-->>R: correctifs + tests
  R-->>U: retest, statuts « fixed », porte rouverte
```

## Compte rendu attendu de tout agent
Résultat, fichiers touchés, décisions, commandes exécutées et résultats exacts, contrôles non faits, risques, prochaine étape.
