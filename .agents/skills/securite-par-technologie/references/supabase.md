# Supabase — points de contrôle

## Surfaces
API REST (PostgREST) et RPC, GraphQL (pg_graphql), Realtime, Storage, Auth, Edge Functions.

## Clés
- [ ] La clé `service_role` (ou `sb_secret_…`) n'apparaît **nulle part** côté client : bundle web, application mobile, variables `NEXT_PUBLIC_*` / `EXPO_PUBLIC_*` / `VITE_*`, réponses des Edge Functions. Cherche les deux formats (JWT et `sb_secret_`).
- [ ] Seule la clé publique (`anon` ou `sb_publishable_…`) est côté client, et la sécurité ne repose **pas** sur son secret.
- [ ] Après migration vers les nouvelles clés, les anciennes clés `anon` / `service_role` ont été **révoquées** (en créer de nouvelles ne désactive pas les anciennes).
- [ ] Les Edge Functions vérifient le JWT de l'utilisateur (réglage `verify_jwt` ou vérification explicite) ; un validateur maison impose l'émetteur et l'algorithme et se met à jour après rotation des clés de signature.

## Row Level Security (RLS)
- [ ] RLS **activée** sur toute table du schéma exposé (`public` et tout schéma ajouté à l'API). Utilise l'outil « advisors » de Supabase pour lister les tables sans RLS.
- [ ] Une politique par opération : SELECT, INSERT, UPDATE **et** DELETE. Oublier UPDATE ou DELETE est fréquent.
- [ ] Les politiques comparent à `auth.uid()` (ou une revendication du JWT), jamais à une colonne que le client remplit (`user_id` envoyé dans le corps).
- [ ] INSERT et UPDATE ont une clause `WITH CHECK` qui empêche d'écrire au nom d'un autre utilisateur ou d'un autre locataire.
- [ ] Applications multi-locataires : chaque politique filtre aussi par `org_id` / `tenant_id` dérivé de l'identité, pas du paramètre de requête.
- [ ] Colonnes sensibles (rôle, statut payé, solde) : non modifiables par l'utilisateur (permissions par colonne, déclencheur, ou mise à jour via une fonction contrôlée).
- [ ] Vues : `security_invoker = true` (sinon la vue s'exécute avec les droits de son créateur et contourne la RLS).
- [ ] Les comptages et la recherche large (`ILIKE`, `count=exact`) ne permettent pas de déduire des données d'autres utilisateurs.

## Fonctions RPC
- [ ] Les fonctions `SECURITY DEFINER` vérifient elles-mêmes l'appelant (`auth.uid()`), et fixent `set search_path = ''` (ou un schéma explicite).
- [ ] Aucune fonction ne prend un `user_id` / `tenant_id` du client pour décider des droits.
- [ ] Les fonctions qui ne doivent pas être publiques ont `REVOKE EXECUTE … FROM anon, authenticated`.

## Storage
- [ ] Buckets privés par défaut ; politiques sur `storage.objects` liées au propriétaire (chemin préfixé par l'identifiant de l'utilisateur, vérifié dans la politique).
- [ ] URL signées à durée courte ; pas de bucket public pour des documents personnels.
- [ ] Type et taille des fichiers limités à l'envoi.

## Realtime
- [ ] Les canaux privés exigent l'autorisation ; les abonnements aux changements de tables respectent la RLS.
- [ ] Les canaux de diffusion et de présence ne transportent pas de données d'autres utilisateurs.

## Auth
- [ ] Confirmation d'e-mail activée si l'application s'appuie sur l'adresse ; URL de redirection limitées à une liste exacte.
- [ ] Les rôles applicatifs viennent de `app_metadata` (modifiable par le serveur seulement), jamais de `user_metadata` (modifiable par l'utilisateur).
