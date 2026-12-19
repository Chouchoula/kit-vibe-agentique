# NestJS — checkpoints

## Surfaces
REST controllers, GraphQL resolvers, WebSocket gateways, microservice handlers (`@MessagePattern`, `@EventPattern`), scheduled tasks, Swagger.

## Guards and authorisation
- [ ] A **global** authentication guard (`APP_GUARD`); exceptions go through an explicit, rare `@Public()` decorator. List every use of `@Public()` and justify it.
- [ ] No method of a protected controller escapes the guard (method added later, an `applyDecorators` decorator that replaces a strict guard).
- [ ] The metadata key read by the guard is identical to the one set by the decorator (`'roles'` vs `'role'`: a guard that finds nothing must **not** allow by default).
- [ ] Guards handle every context (`context.getType()`: http, ws, rpc); a guard written for HTTP that returns `true` elsewhere opens WebSockets and microservices.
- [ ] **Object-level** authorisation in the service: the query filters by owner or tenant taken from the token, not just "the user is logged in".
- [ ] Microservice handlers and WebSocket gateways have their own authentication (no implicit trust in the internal transport).

## Input validation
- [ ] A global `ValidationPipe` with `whitelist: true` **and** `forbidNonWhitelisted: true`.
- [ ] Nested objects: `@ValidateNested()` **with** `@Type(() => Dto)`; arrays: `@ValidateNested({ each: true })`. Without `@Type`, the nested object is not validated.
- [ ] URL parameters typed (`ParseIntPipe`, `ParseUUIDPipe`) before reaching the ORM.
- [ ] `transform: true`: check that implicit conversion (`"false"`, `"null"`) does not mislead business logic that tests truthiness.
- [ ] Sensitive fields (`role`, `isAdmin`, `ownerId`, `balance`) do not exist in the create and update DTOs (mass assignment).
- [ ] Validation groups and `@ValidateIf()` do not create a path where a field escapes all validation.

## Data and ORM
- [ ] No `$queryRawUnsafe` (Prisma) and no concatenation in `query()` / `QueryBuilder` (TypeORM); bound parameters everywhere.
- [ ] Mongoose: filters built from typed values (no client object passed as-is to `find`), no `$where`.
- [ ] Responses go through an output DTO or `ClassSerializerInterceptor` with `@Exclude()`: no password hash, tokens or internal fields returned.

## Configuration and exposure
- [ ] Swagger (`/api`, `/api-docs`, `/api-json`) and the GraphQL playground disabled in production or protected.
- [ ] Exception filters do not return the stack trace or internal messages in production.
- [ ] `@nestjs/throttler` active on login, sign-up, reset and code verification; every `@SkipThrottle()` is justified.
- [ ] Health and metrics endpoints (`/health`, `/metrics`) not public or without sensitive information.
- [ ] CORS limited to known origins; `helmet()` enabled.
- [ ] JWT: algorithm enforced, short expiry, secret from configuration (never hard-coded), issuer and audience verified.
- [ ] File uploads (`FileInterceptor`): size and type limited, file name regenerated on the server.
- [ ] Check the adapter version (Express or Fastify) before concluding on how nested query parameters are parsed.
