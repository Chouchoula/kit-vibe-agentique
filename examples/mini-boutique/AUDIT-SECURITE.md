# Audit de sécurité de la mini boutique — `/securiser` (26 points)

Date : 19 décembre 2026. Périmètre : `examples/mini-boutique` (serveur Node sans dépendance, simulateur d'agrégateur).
Méthode : `node .kit/kit.mjs scan` (scanners intégrés `paiements`, `emails`, `durcissement`, historique Git compris), puis revue manuelle en lecture seule de chaque point, corrections, tests qui prouvent les protections, nouveau passage des scanners.
Non exécutés ici : gitleaks, semgrep, osv-scanner et trivy (non installés, Docker absent) ; aucun test actif (pas d'autorisation dans le profil, et inutile pour un exemple local).
Ce rapport dit ce qui a été vérifié ; il ne certifie pas que l'application est sûre.

## Failles trouvées et corrigées

| Id | Sévérité | Point | Constat (preuve) | Correction | Test qui le prouve |
|---|---|---|---|---|---|
| MB-01 | **Élevée** | 19, 20, 11 | Sans variable `AGREGATEUR`, le serveur démarrait **en production avec le simulateur** (`server/paiements/index.mjs`, repli `|| 'simulateur'`). Sa route `POST /simulateur/<id>/approuver` permettait alors à n'importe qui de valider un paiement sans payer. Trouvé par la revue, aucun scanner ne pouvait le voir. | Avec `NODE_ENV=production`, `AGREGATEUR` est obligatoire et le simulateur est refusé au démarrage. | `production : le simulateur de paiement est refusé, AGREGATEUR est obligatoire` |
| MB-02 | Moyenne | 12 | Aucune limite de requêtes : un script pouvait créer des commandes à l'infini (saturation de la mémoire, faux stock réservé). Indice **DUR012**. | Limiteur par IP : 10 commandes par minute, 120 notifications par minute ; réponse 429 avec `Retry-After`. | `limite de requêtes : 429 au-delà du seuil…` |
| MB-03 | Moyenne | 8 | Une notification de paiement à signature invalide était refusée **sans trace** : une tentative de fraude passait inaperçue. Revue. | Événements `alerte_signature_invalide` (avec l'IP) et `alerte_limite_depassee` journalisés. | `signature de notification invalide : alerte journalisée` |
| MB-04 | Moyenne | 16 | `POST /api/commandes` acceptait n'importe quel type de contenu : un formulaire caché sur un autre site pouvait créer des commandes au nom du visiteur. Revue. | JSON obligatoire (415 sinon) : un autre site ne peut plus envoyer cette requête sans prévol CORS, que le serveur n'autorise pas. | `commande refusée si le corps n'est pas du JSON` |
| MB-05 | Faible | 4, 14 | Pas de HSTS ; les en-têtes de sécurité n'étaient envoyés que sur les fichiers statiques, pas sur l'API ; pas de protection contre l'affichage dans un cadre (clickjacking). Indice **DUR011**. | `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy` sur toutes les réponses ; CSP avec `frame-ancestors 'none'`. | `en-têtes de sécurité sur l'API et sur les pages` |
| MB-06 | Faible | 11, 2 | Variables `AGREGATEUR` et `SECRET_NOTIFICATION` non documentées ; pas de `.gitignore` pour `.env`. Indice **DUR015**. | `.env.example` et `.gitignore` ajoutés. | Scanner `durcissement` : 0 indice |

Avant : 3 indices de scanner + 3 failles trouvées par la revue. Après : **0 indice**, 12 tests sur 12 réussis (`npm test`).

## Les 26 points

| # | Point | Statut | Preuve ou raison |
|---|---|---|---|
| 1 | Vraie authentification | Non applicable | Pas de comptes dans l'exemple (achat sans compte) ; skill `authentification-comptes` pour en ajouter |
| 2 | Clés d'API cachées | Conforme | Aucun secret dans `public/` ; secret de notification en variable d'environnement (PAY, MAIL, DUR008 : 0) |
| 3 | Base de données | Non applicable | Données en mémoire ; à revoir avec une vraie base |
| 4 | HTTPS imposé | Corrigé (MB-05) | HSTS envoyé ; la redirection HTTP → HTTPS se règle chez l'hébergeur |
| 5 | Mots de passe hachés | Non applicable | Pas de mot de passe |
| 6 | Validation côté serveur | Conforme | `calculerTotal` refuse produit inconnu et quantité hors 1 à 20 ; corps limité à 16 Kio (413) |
| 7 | Failles XSS | Conforme | Le client n'insère les données qu'avec `textContent` ; CSP `script-src 'self'` (DUR005 : 0) |
| 8 | Activités suspectes | Corrigé (MB-03) | Alertes journalisées ; à brancher sur un outil d'alerte en production |
| 9 | Routes admin | Non applicable | Pas d'administration |
| 10 | Requêtes paramétrées | Non applicable | Pas de SQL |
| 11 | Variables d'environnement | Corrigé (MB-01, MB-06) | `.env.example` ; refus de démarrer en production sans `AGREGATEUR` |
| 12 | Limite de requêtes | Corrigé (MB-02) | 429 testé |
| 13 | CORS restreint | Conforme | Aucun en-tête CORS : seule l'origine du site appelle l'API |
| 14 | En-têtes de sécurité | Corrigé (MB-05) | Testés sur l'API et les pages |
| 15 | Cookies de session | Non applicable | Aucun cookie |
| 16 | Protection CSRF | Corrigé (MB-04) | 415 testé ; pas de cookie de session à voler |
| 17 | Liens de réinitialisation | Non applicable | Pas de comptes ni d'e-mails |
| 18 | Type et taille des fichiers | Non applicable | Aucun envoi de fichier |
| 19 | Prix et paiements | Conforme + corrigé (MB-01) | Montant recalculé par le serveur, signature vérifiée, statut relu, idempotence (tests existants) |
| 20 | Debug en production | Conforme | Erreurs génériques (`erreur_interne`), aucune trace renvoyée |
| 21 | Dépendances vulnérables | Non vérifié | Aucune dépendance d'exécution ; osv-scanner non installé pour `@playwright/test` (outil de test) |
| 22 | Paquets inutilisés | Conforme | Une seule dépendance de développement, utilisée par `test:ux` |
| 23 | Fichiers exposés | Conforme | `public/` ne contient que l'application ; `servirFichier` n'accepte qu'un nom de fichier (pas de `../`) (DUR007 : 0) |
| 24 | Historique Git | Conforme | DUR020 et DUR021 sur l'historique du dépôt : 0 ; gitleaks en mode historique non exécuté (non installé) |
| 25 | Audit complet | Fait | Ce rapport |
| 26 | Tests et rapport | Fait | 5 tests ajoutés, un par protection |

## Ce qui reste à faire avant une vraie mise en ligne
- Remplacer le simulateur par l'adaptateur d'un vrai agrégateur, avec ses clés en variables d'environnement (skill `paiements-agregateurs`).
- Stocker les commandes et les événements traités dans une base (aujourd'hui en mémoire : perdus au redémarrage) et porter le limiteur dans Redis si plusieurs instances tournent.
- Activer la redirection HTTPS chez l'hébergeur et brancher les alertes du journal sur un outil de surveillance.
- Lancer gitleaks, semgrep et osv-scanner (ou Docker) pour compléter les scanners intégrés.
