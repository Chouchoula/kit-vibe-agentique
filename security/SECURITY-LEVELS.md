# Profils de sécurité L1 / L2 / L3

Le profil fixe l'intensité des contrôles demandés aux agents et les règles de la porte de livraison. Il est enregistré dans `security/security-profile.json`. Il ne certifie pas l'application.

```bash
node .kit/kit.mjs security        # afficher ou choisir le niveau (interactif)
node .kit/kit.mjs security L2     # choisir directement
node .kit/kit.mjs gate            # appliquer la porte de livraison
```

| Profil | Cible | Pour qui | Contrôles requis (`required_checks`) |
|---|---|---|---|
| **L1** Essentiel | ASVS 5.0 niveau 1 | prototype, outil interne sans données réelles | secrets, dépendances, SAST de base, autorisation élémentaire, revue des risques |
| **L2** Renforcé (recommandé) | ASVS 5.0 niveau 2 | application publique, comptes, données personnelles, transactions, géolocalisation | modèle de menaces, secrets, dépendances, SAST, API/authentification/autorisation, base de données, DAST passif autorisé, rapport et retests |
| **L3** Critique | ASVS 5.0 niveau 3 | actifs critiques, données très sensibles, transactions à forte valeur | tout L2 + revue d'architecture formelle, chaîne d'approvisionnement renforcée (SBOM), DAST autorisé, revue indépendante humaine |

## Règles de blocage

| Règle | L1 | L2 | L3 |
|---|---|---|---|
| Secret exposé (confirmé ou potentiel) | bloque | bloque | bloque |
| Vulnérabilité critique confirmée | bloque | bloque | bloque |
| Vulnérabilité élevée confirmée | avertit | bloque | bloque |
| Vulnérabilité critique potentielle (non confirmée) | avertit | avertit | bloque |
| Exception sans approbateur, justification ou expirée | bloque | bloque | bloque |

Les constats viennent de `security/findings.json` (consolidé par l'agent `security-report-auditor`) et des rapports SARIF de `security/reports/` (scanners). Les résultats de scanners sont « potentiels » tant qu'ils ne sont pas confirmés, sauf les secrets, toujours bloquants jusqu'à vérification.

## Où la porte s'applique
1. **En local** : `node .kit/kit.mjs gate` (code de sortie 1 si bloqué).
2. **Dans Claude Code** : le hook `.kit/hooks/guard.mjs` exécute la porte avant tout `git push`, publication ou déploiement, et refuse la commande si elle est bloquée.
3. **En CI** : le workflow `.github/workflows/kit-security-gate.yml` lance gitleaks, Semgrep et OSV-Scanner, puis la porte, et fait échouer la pull request.

## Tests actifs
Interdits tant que `authorization.active_testing` vaut `false`. Pour les autoriser, renseigner `environment`, `scope` (URL exactes), `approved_by` et `expires`. `node .kit/kit.mjs validate` refuse une autorisation incomplète ou expirée.

Exemple d'autorisation (préproduction, 30 jours) :

```json
"authorization": {
  "active_testing": true,
  "environment": "staging",
  "scope": ["https://staging.monapp.cg", "code"],
  "approved_by": "Nom du responsable",
  "expires": "2027-01-31"
}
```

- Chaque hôte visé doit figurer dans `scope` (comparaison sur le nom d'hôte exact).
- `"code"` autorise l'analyse du code source par Strix (`-t ./`, dépôt GitHub, spécification OpenAPI ou collection Postman).
- Un environnement dont le nom contient « prod » est refusé par le hook : les agents d'attaque envoient de vraies charges et peuvent modifier des données.

## Trois référentiels, trois échelles différentes
- **OWASP ASVS 5.0.0** : exigences de vérification applicative ; niveaux 1 à 3 de vérification, pas des certificats. Une exigence non testée ne peut pas être marquée conforme.
- **OWASP SAMM 2.0** : maturité des pratiques de l'organisation (5 fonctions, 15 pratiques, niveaux 0 à 3). Sans rapport avec les niveaux ASVS.
- **NIST SP 800-218 SSDF 1.1** : pratiques de développement sécurisé (PO, PS, PW, RV). Pas de niveau de certification.

## Choisir
L2 par défaut pour toute application publique. L3 doit être justifié par une analyse de risque et accompagné d'une revue humaine spécialisée. L1 convient temporairement à un prototype local sans données réelles, avec réévaluation avant toute ouverture.

> Aucun outil automatique ni agent IA ne garantit l'absence de vulnérabilité.
