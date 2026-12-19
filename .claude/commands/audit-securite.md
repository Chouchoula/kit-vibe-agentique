---
description: "Lancer un audit de sécurité complet en lecture seule avec l'équipe sécurité, selon le niveau L1/L2/L3 du profil, et produire un rapport fondé sur des preuves."
argument-hint: "[périmètre : dossier, fonctionnalité ou vide pour tout le dépôt]"
---
<!-- Fichier généré depuis .kit/commands/audit-securite.md par « node .kit/kit.mjs build ». Ne pas modifier à la main. -->

Agis comme l'agent `auditeur-securite`.
1. Lis `security/security-profile.json` et annonce le niveau, les contrôles requis et l'état de l'autorisation de tests actifs.
2. Vérifie les outils disponibles avec `node .kit/kit.mjs doctor`, puis lance `node .kit/kit.mjs scan`.
3. Fais intervenir les auditeurs spécialisés selon le plan du profil, en lecture seule.
4. Fais consolider par `security-report-auditor` dans `security/findings.json` et `security/reports/AUDIT-<date>.md`.
5. Exécute `node .kit/kit.mjs gate` et indique clairement si la livraison est bloquée.

Ne modifie aucun fichier applicatif. Aucun test actif sans autorisation valide dans le profil.

Périmètre : $ARGUMENTS
