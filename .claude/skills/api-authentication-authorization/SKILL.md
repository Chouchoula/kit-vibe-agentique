---
name: api-authentication-authorization
description: Concevoir et auditer l'authentification et l'autorisation des API - sessions, JWT, OAuth2/OIDC, mots de passe, MFA, contrôle d'accès par objet (BOLA/IDOR), rôles, affectation de masse, limitation de débit, CORS, webhooks - selon l'OWASP API Security Top 10 et ASVS 5.0. À utiliser pour coder ou vérifier tout endpoint protégé.
---

# Authentification et autorisation des API

## Matrice des endpoints
Pour chaque route : méthode, chemin, authentification, rôle requis, contrôle de propriété, validation, limite de débit, statut.

| Méthode | Chemin | Auth | Rôle | Propriété vérifiée | Validation | Débit | Statut |
|---|---|---|---|---|---|---|---|
| GET | /orders/:id | JWT | client | `userId` | id UUID | 60/min | à vérifier |

## Authentification
- Mots de passe : argon2id (ou bcrypt/scrypt), longueur minimale 8 à 12, vérification contre les mots de passe compromis, pas de règles de composition absurdes.
- MFA disponible pour les comptes sensibles (TOTP, WebAuthn/passkeys).
- Anti-énumération : messages identiques pour « compte inconnu » et « mauvais mot de passe ».
- Limitation : ralentissement ou verrouillage progressif, captcha après échecs répétés.
- Réinitialisation : jeton aléatoire à usage unique, durée courte, invalidation des sessions après changement.

## Sessions et jetons
- JWT : signature vérifiée, algorithme imposé côté serveur (`none` refusé), `exp` court (5–15 min), `aud` et `iss` contrôlés, secret ou clé robuste.
- Rafraîchissement : rotation à chaque usage, détection de réutilisation, révocation à la déconnexion.
- Cookies : `HttpOnly`, `Secure`, `SameSite=Lax` ou `Strict`, protection CSRF si l'authentification repose sur des cookies.
- Mobile : stockage sécurisé natif (Keychain, Keystore), jamais en clair.

## Autorisation (le point le plus souvent raté)
1. **BOLA/IDOR** : toute ressource récupérée par identifiant est filtrée par le propriétaire ou le locataire : `findFirst({ where: { id, userId } })`.
2. **Fonction** : routes d'administration protégées côté serveur, pas seulement masquées dans l'interface.
3. **Propriétés** : liste blanche des champs modifiables (DTO), jamais `update(req.body)`.
4. **Centralisation** : politique d'autorisation dans un module unique (gardes, middlewares, policies) plutôt que dispersée.
5. **Refus par défaut** : une route sans règle explicite est refusée.

## Autres risques API
Consommation non limitée (pagination, taille, profondeur GraphQL), SSRF via URL fournie, inventaire incomplet (anciennes versions exposées), configuration (CORS `*` avec identifiants, débogage actif), consommation non sûre d'API tierces (valider leurs réponses).

## Webhooks
Signature HMAC vérifiée en temps constant, horodatage contrôlé contre le rejeu, idempotence par identifiant d'événement, endpoint sans autre effet que la file de traitement.

## Tests à écrire
- Anonyme → 401 ; autre utilisateur → 403 ou 404 ; rôle insuffisant → 403.
- Champ `role` dans le corps ignoré.
- 6e tentative de connexion en 1 minute → 429.
- Webhook à signature invalide → 400 sans effet.
