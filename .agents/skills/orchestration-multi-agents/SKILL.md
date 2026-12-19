---
name: orchestration-multi-agents
description: Répartir un travail complexe entre agents spécialisés (lots indépendants, propriété des fichiers, contexte autonome, intégrateur unique, validation globale). À utiliser seulement quand le travail comporte des domaines réellement séparables ou exige une revue indépendante.
---

# Orchestration multi-agents

## Quand l'utiliser
- Plusieurs domaines séparables (API, interface, base, CI).
- Recherches ou revues parallèles en lecture seule.
- Besoin d'un regard indépendant (revue, audit).

Pour une tâche simple, un seul agent suffit : chaque délégation coûte du contexte et du temps.

## Procédure
1. **Décomposer** l'objectif en lots aux frontières nettes.
2. **Briefer chaque agent** avec un contexte autonome (il ne voit pas ta conversation) :
   - objectif et critère de fin ;
   - chemins et fichiers autorisés en écriture ;
   - contraintes (conventions, sécurité, niveau du profil) ;
   - commandes de vérification ;
   - format du livrable attendu.
3. **Propriété** : un seul agent écrit dans un fichier donné pendant une phase. Les agents en lecture seule peuvent travailler en parallèle.
4. **Paralléliser** uniquement les lots sans dépendance ; séquencer les autres (schéma → API → interface).
5. **Intégrer** : un intégrateur unique relit, arbitre les conflits, fusionne.
6. **Valider** globalement : tests complets, lint, build, revue indépendante, porte de sécurité.

## Modèle de brief
```
Rôle : developpeur-backend-api
Objectif : endpoint POST /orders/:id/cancel (critères en annexe)
Fichiers autorisés : src/orders/**, test/orders/**
Interdits : prisma/**, .github/**
Vérification : npm test -- orders && npm run lint
Livrable : diff, tests ajoutés, sortie des commandes, points non vérifiés
```

## Règles
- Les agents ne sont pas des sources de vérité : contrôle chaque livrable.
- Le coordinateur reste responsable de la cohérence finale.
- Toute action risquée suit les règles d'approbation d'`AGENTS.md`.

## Porte de sécurité
Avant une livraison, lis `security/security-profile.json` et exécute `node .kit/kit.mjs gate`. Pour un audit dédié, lance l'équipe sécurité en lecture seule, puis une remédiation séparée après accord.
