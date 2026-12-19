# Firebase — points de contrôle

## Surfaces
Firestore, Realtime Database, Cloud Storage, Auth (jetons, revendications personnalisées), App Check, Cloud Functions, Hosting.

## Règles Firestore
- [ ] Aucune règle `allow read, write: if true;` ni le mode test de la console (`if request.time < timestamp.date(...)`) en production.
- [ ] `request.auth != null` n'est **jamais** la seule condition : un compte gratuit ou anonyme suffirait à tout lire.
- [ ] La propriété est vérifiée sur la donnée stockée (`resource.data.ownerId == request.auth.uid`) et, à l'écriture, sur la donnée envoyée (`request.resource.data.ownerId == request.auth.uid`).
- [ ] Validation des champs à l'écriture : liste des clés autorisées (`keys().hasOnly([...])`), types, et interdiction de modifier `role`, `isAdmin`, `tenantId`, `plan`.
- [ ] Les règles `list` (requêtes) sont aussi strictes que `get` : une règle par document ne protège pas une requête sur toute la collection.
- [ ] Les requêtes `collectionGroup` sont couvertes par une règle `match /{path=**}/collection/{id}` explicite.
- [ ] Multi-locataires : le locataire vient d'une revendication du jeton (`request.auth.token.orgId`), pas d'un champ du document créé par le client.

## Realtime Database
- [ ] Pas de `.read` / `.write` à `true` ou `auth != null` à la racine ou sur un nœud large.
- [ ] Règles granulaires par chemin avec `auth.uid` ; `.validate` sur les nœuds de rôles et d'appartenance.

## Cloud Storage
- [ ] Pas de `{allPaths=**}` ouvert ; chemins préfixés par `request.auth.uid` et vérifiés.
- [ ] Taille et type de contenu limités (`request.resource.size`, `contentType`).
- [ ] URL signées à durée courte ; listing de bucket non public.

## Auth et revendications
- [ ] Les rôles sont des revendications personnalisées posées par le serveur (Admin SDK), jamais un champ de profil modifiable par l'utilisateur.
- [ ] La connexion anonyme est désactivée si elle n'est pas utile, ou les règles en tiennent compte.
- [ ] Domaines autorisés de l'authentification limités à ceux de l'application.

## Cloud Functions
- [ ] L'Admin SDK contourne **toutes** les règles : chaque fonction vérifie elle-même `context.auth` / le jeton et les droits sur l'objet visé.
- [ ] Les fonctions `onRequest` vérifient le jeton (en-tête `Authorization`) ; CORS limité aux origines de l'application.
- [ ] Les déclencheurs qui accordent un rôle ou génèrent une URL signée ne peuvent pas être provoqués par un document que l'utilisateur écrit librement.
- [ ] Secrets dans Secret Manager (`defineSecret`), pas dans le code ni dans la config publique.

## App Check
- [ ] Activé et appliqué sur Firestore, Storage et Functions — mais considéré comme une défense en profondeur : il ne remplace pas les règles.

## Outils de vérification
- [ ] Les règles sont versionnées (`firestore.rules`, `storage.rules`, `database.rules.json`) et testées avec l'émulateur (`@firebase/rules-unit-testing`) : un test par règle, cas autorisé et cas refusé.
