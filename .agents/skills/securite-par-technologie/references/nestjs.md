# NestJS — points de contrôle

## Surfaces
Contrôleurs REST, résolveurs GraphQL, passerelles WebSocket, gestionnaires de microservices (`@MessagePattern`, `@EventPattern`), tâches planifiées, Swagger.

## Gardes et autorisation
- [ ] Une garde d'authentification **globale** (`APP_GUARD`) ; les exceptions passent par un décorateur `@Public()` explicite et rare. Liste chaque usage de `@Public()` et justifie-le.
- [ ] Aucune méthode d'un contrôleur protégé n'échappe à la garde (méthode ajoutée plus tard, décorateur `applyDecorators` qui remplace une garde stricte).
- [ ] La clé de métadonnée lue par la garde est identique à celle posée par le décorateur (`'roles'` contre `'role'` : une garde qui ne trouve rien ne doit **pas** autoriser par défaut).
- [ ] Les gardes gèrent tous les contextes (`context.getType()` : http, ws, rpc) ; une garde écrite pour HTTP qui renvoie `true` ailleurs ouvre les WebSockets et microservices.
- [ ] Autorisation **par objet** dans le service : la requête filtre par propriétaire ou locataire issu du jeton, pas seulement « l'utilisateur est connecté ».
- [ ] Les gestionnaires de microservices et les passerelles WebSocket ont leur propre authentification (pas de confiance implicite dans le transport interne).

## Validation des entrées
- [ ] `ValidationPipe` global avec `whitelist: true` **et** `forbidNonWhitelisted: true`.
- [ ] Objets imbriqués : `@ValidateNested()` **avec** `@Type(() => Dto)` ; tableaux : `@ValidateNested({ each: true })`. Sans `@Type`, l'objet imbriqué n'est pas validé.
- [ ] Paramètres d'URL typés (`ParseIntPipe`, `ParseUUIDPipe`) avant d'atteindre l'ORM.
- [ ] `transform: true` : vérifier que la conversion implicite (`"false"`, `"null"`) ne trompe pas une logique métier qui teste la véracité.
- [ ] Les champs sensibles (`role`, `isAdmin`, `ownerId`, `balance`) n'existent pas dans les DTO de création et de mise à jour (affectation de masse).
- [ ] Les groupes de validation et `@ValidateIf()` ne créent pas de chemin où un champ échappe à toute validation.

## Données et ORM
- [ ] Pas de `$queryRawUnsafe` (Prisma) ni de concaténation dans `query()` / `QueryBuilder` (TypeORM) ; paramètres liés partout.
- [ ] Mongoose : filtres construits à partir de valeurs typées (pas d'objet du client passé tel quel dans `find`), pas de `$where`.
- [ ] Les réponses passent par un DTO de sortie ou `ClassSerializerInterceptor` avec `@Exclude()` : pas de hash de mot de passe, jetons ou champs internes renvoyés.

## Configuration et exposition
- [ ] Swagger (`/api`, `/api-docs`, `/api-json`) et le terrain de jeu GraphQL désactivés en production ou protégés.
- [ ] Les filtres d'exception ne renvoient pas la pile d'appels ni les messages internes en production.
- [ ] `@nestjs/throttler` actif sur connexion, inscription, réinitialisation et vérification de code ; chaque `@SkipThrottle()` est justifié.
- [ ] Points de santé et de métriques (`/health`, `/metrics`) non publics ou sans information sensible.
- [ ] CORS limité aux origines connues ; `helmet()` activé.
- [ ] JWT : algorithme imposé, expiration courte, secret depuis la configuration (jamais en dur), vérification de l'émetteur et de l'audience.
- [ ] Envois de fichiers (`FileInterceptor`) : taille et type limités, nom de fichier régénéré côté serveur.
- [ ] Vérifier la version de l'adaptateur (Express ou Fastify) avant de conclure sur l'analyse des paramètres de requête imbriqués.
