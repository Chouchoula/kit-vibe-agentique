# Rapport d'audit de sécurité — BoutiqueDemo (fictif)

| Élément | Valeur |
|---|---|
| Date | 2026-12-18 |
| Commit / version | `3f2c9e1` sur `main` |
| Profil | L2 — Renforcé (ASVS 5.0 niveau 2) |
| Périmètre | API `src/`, application mobile `app/`, migrations `prisma/` |
| Exclusions | infrastructure de l'hébergeur, prestataire de paiement |
| DAST | non testé (aucune autorisation active dans le profil) |
| Revue humaine | non (à prévoir avant ouverture publique) |

## 1. Synthèse exécutive
L'application présente un risque **élevé** : un client connecté peut consulter les commandes d'autres clients (SEC-001). Une clé de service Supabase est présente dans le code mobile (SEC-003). **La porte de livraison est bloquée** tant que ces deux constats ne sont pas corrigés et la clé révoquée. Les autres constats sont de gravité moyenne ou faible.

| Sévérité | Confirmés | Potentiels | Corrigés |
|---|---|---|---|
| Critique | 1 | 0 | 0 |
| Élevée | 1 | 1 | 0 |
| Moyenne | 1 | 0 | 0 |
| Faible | 2 | 0 | 0 |

## 2. Méthode et outils
Modélisation STRIDE, revue d'architecture, Gitleaks 8.x (arbre de travail), Semgrep (`p/default`), OSV-Scanner 2.x, revue manuelle des contrôleurs, des politiques RLS et des migrations.

## 3. Couverture des contrôles requis
| Contrôle | Statut |
|---|---|
| modele-de-menaces | fait |
| secrets | fait (historique Git non analysé) |
| dependances | fait |
| sast | fait |
| api-authentification-autorisation | fait |
| base-de-donnees | fait |
| dast-passif-autorise | non fait (pas d'autorisation) |
| rapport-et-retests | fait (retests à planifier) |

## 4. Constats
### SEC-003 — Clé `service_role` Supabase dans l'application mobile (Critique, confirmé)
- **Emplacement** : `app/lib/supabase.ts:4`
- **Preuve (expurgée)** : `createClient(URL, "eyJh****")` ; le jeton décodé porte le rôle `service_role`.
- **Impact** : contournement complet de la RLS, lecture et écriture de toute la base par quiconque extrait l'application.
- **Références** : ASVS V13 (configuration et secrets), CWE-798.
- **Recommandation** : révoquer la clé, utiliser la clé `anon` côté client, déplacer les opérations privilégiées dans une fonction serveur.
- **Retest** : Gitleaks propre, bundle mobile sans jeton `service_role`, opérations admin refusées avec la clé `anon`.

### SEC-001 — Commandes d'autres clients accessibles (Élevée, confirmé)
- **Emplacement** : `src/orders/orders.controller.ts:42`
- **Preuve** : `findUnique({ where: { id } })` sans filtre sur l'utilisateur connecté.
- **Impact** : fuite des commandes, adresses et téléphones de tous les clients.
- **Références** : ASVS V8 (autorisation), CWE-639, OWASP API1:2023.
- **Recommandation** : `findFirst({ where: { id, userId: user.id } })` et politique d'accès centralisée.
- **Retest** : test d'intégration « l'utilisateur B reçoit 404 sur la commande de A ».

*(Constats SEC-002, SEC-004 et SEC-005 détaillés de la même façon dans un rapport réel.)*

## 5. Risques résiduels et limites
Historique Git non analysé ; aucun test dynamique ; la revue par IA peut manquer des failles de logique métier complexes.

## 6. Plan de remédiation
| Priorité | Constat | Action | Retest |
|---|---|---|---|
| 1 | SEC-003 | révoquer la clé (humain), retirer du code | Gitleaks + test RLS |
| 2 | SEC-001 | filtre par propriétaire + test | test d'intégration |
| 3 | SEC-002 | limitation de débit sur la connexion | test 429 |

> Ce rapport décrit les vérifications effectuées à une date donnée. Il ne constitue ni une certification ni une garantie d'absence de vulnérabilité.
