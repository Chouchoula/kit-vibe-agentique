---
name: incident-response-secure-operations
description: Réagir à un incident de sécurité et exploiter une application de façon sûre - détection, confinement, éradication, reprise, communication, analyse post-incident, journalisation et surveillance. À utiliser lors d'une fuite de secret, d'une compromission suspectée ou pour préparer un runbook de sécurité.
---

# Réponse aux incidents et exploitation sécurisée

## Pendant un incident
1. **Qualifier** : que s'est-il passé, depuis quand, quels systèmes et données, l'incident est-il en cours ?
2. **Prévenir** les responsables (propriétaire du produit, référent sécurité) ; ouvrir un journal horodaté des actions.
3. **Confiner** (avec accord humain) : révoquer les secrets et jetons concernés, invalider les sessions, désactiver le compte ou la fonctionnalité compromise, bloquer l'adresse ou la route au pare-feu.
4. **Préserver les preuves** : journaux, captures, état des systèmes, avant toute remise à zéro.
5. **Éradiquer** la cause : correctif, mise à jour, suppression des accès illégitimes.
6. **Rétablir** : redéploiement depuis une source saine, surveillance renforcée, vérification de l'intégrité des données.
7. **Communiquer** : utilisateurs touchés et autorités si la réglementation l'exige (délais légaux selon le pays et le type de données), message factuel.
8. **Analyser** après coup, sans recherche de coupable : chronologie, cause racine, ce qui a fonctionné, actions préventives avec responsables et échéances.

## Fuite de secret : réponse rapide
Révoquer → régénérer → remplacer dans la configuration → vérifier les journaux d'usage du fournisseur → analyser le dépôt (`gitleaks`) → ajouter la prévention. La purge de l'historique Git ne remplace jamais la révocation.

## Exploitation sécurisée au quotidien
- **Journaux** structurés, horodatés en UTC, sans secrets ni données personnelles inutiles ; événements de sécurité tracés (connexions, échecs, changements de droits, accès administrateur, exports).
- **Surveillance** : alertes sur pics d'erreurs 401/403/5xx, connexions anormales, activité nocturne inhabituelle, coûts cloud anormaux.
- **Correctifs** : mises à jour de sécurité appliquées selon un délai défini par sévérité.
- **Accès** : comptes nominatifs, MFA obligatoire pour les consoles, revue périodique des accès, départs traités le jour même.
- **Sauvegardes** : chiffrées, hors ligne ou immuables, restauration testée.

## Runbook type
| Symptôme | Diagnostic | Action immédiate | Retour arrière | Contact |
|---|---|---|---|---|
| Pic d'erreurs 401 | journaux d'authentification | limiter le débit, vérifier l'origine | — | référent sécurité |

## Règles
Les agents IA assistent (analyse, préparation des commandes, rédaction) ; les actions de confinement sur des systèmes réels sont exécutées ou approuvées par un humain.
