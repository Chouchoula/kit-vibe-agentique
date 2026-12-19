# Next.js — points de contrôle

## Surfaces
App Router (`app/`) et Pages Router (`pages/`) souvent mélangés, Route Handlers (`app/api/**`), routes API (`pages/api/**`), Server Actions, Server Components, middleware (`middleware.ts` / `proxy.ts` selon la version), images (`next/image`), cache et revalidation, NextAuth / Auth.js.

## Versions et avis de sécurité
- [ ] Version de `next`, `react` et `react-server-dom-*` relevée dans le fichier de verrouillage et comparée aux avis officiels (Next.js, React, GitHub Advisories). Deux avis majeurs récents à vérifier : CVE-2025-29927 (contournement du middleware par en-tête interne) et CVE-2025-55182 (décodage des Server Components). Ne conclus qu'après lecture de l'avis et des versions corrigées.

## Autorisation
- [ ] Le middleware n'est **jamais** le seul contrôle d'accès : chaque Route Handler, route API, Server Action et page serveur sensible revérifie la session.
- [ ] Les **Server Actions** sont des points d'accès publics : chacune vérifie l'identité **et** le droit sur l'objet reçu en argument. Un bouton masqué dans l'interface ne protège rien.
- [ ] Même niveau de contrôle dans `app/api` et `pages/api` quand les deux coexistent.
- [ ] Les identifiants d'objets reçus (paramètres, arguments d'action) sont vérifiés contre l'utilisateur courant (pas d'IDOR).
- [ ] Les pages d'administration, de brouillon et de prévisualisation ne sont pas seulement cachées dans l'interface ; vérifie aussi `sitemap.xml` et `robots.txt` pour des chemins internes listés par erreur.

## Secrets et données envoyées au client
- [ ] Aucun secret dans une variable `NEXT_PUBLIC_*` (elles sont intégrées au bundle).
- [ ] Les modules serveur importent `server-only` ; aucune clé n'arrive dans un composant client.
- [ ] Les props passées d'un Server Component à un Client Component ne contiennent que le nécessaire (pas l'objet utilisateur complet avec hash, jetons ou champs internes) ; utilise un DTO.
- [ ] Les réponses d'API ne renvoient pas les enregistrements entiers de l'ORM (`select` explicite).

## Cache et revalidation
- [ ] Aucune donnée propre à un utilisateur dans un cache partagé (CDN, cache de données, ISR) sans clé d'identité : `cache: 'no-store'`, `dynamic = 'force-dynamic'` ou `revalidate = 0` selon la version, à vérifier dans la documentation de la version installée.
- [ ] Les points de revalidation à la demande (`revalidatePath`, `revalidateTag`) exigent un secret fort, transmis hors URL si possible, et ne se déclenchent pas sur un hôte non validé.
- [ ] Le mode brouillon / prévisualisation exige un secret et ne fuit pas en production.

## Authentification (NextAuth / Auth.js)
- [ ] `callbackUrl` et redirections limitées à des chemins relatifs ou à une liste d'hôtes exacte.
- [ ] `state`, `nonce` et PKCE actifs pour chaque fournisseur OAuth.
- [ ] Secret (`AUTH_SECRET` / `NEXTAUTH_SECRET`) fort et hors du code ; audience et émetteur des JWT vérifiés sur toutes les routes.
- [ ] Les rappels (`callbacks.session`, `callbacks.jwt`) n'exposent pas de données sensibles dans la session côté client.

## Images et contenus distants
- [ ] `images.remotePatterns` restreint à des hôtes précis (pas de joker large) ; pas de chargeur personnalisé qui récupère une URL arbitraire côté serveur.
- [ ] SVG distants refusés ou servis avec une politique de sécurité stricte.

## En-têtes
- [ ] Content-Security-Policy, `X-Frame-Options` ou `frame-ancestors`, `Referrer-Policy`, `Strict-Transport-Security` définis (`next.config` `headers()` ou middleware).
