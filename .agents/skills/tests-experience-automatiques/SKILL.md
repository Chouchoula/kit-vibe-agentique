---
name: tests-experience-automatiques
description: Tester automatiquement l'expérience d'une application dès qu'elle est créée ou modifiée - scanner d'expérience du kit, parcours Playwright joués par des profils d'utilisateurs (pressé, novice, réseau lent, téléphone modeste, lecteur d'écran, zoom, méfiant sur le paiement…), panel d'utilisateurs simulés et rapport priorisé. À utiliser après la création d'une app, d'un écran ou d'un parcours, avant une livraison, ou quand on demande si l'app plaira à ses utilisateurs.
---

# Tests d'expérience automatiques

## Quand ça se déclenche
L'orchestrateur lance l'agent `testeur-experience` **sans attendre qu'on le demande** :
- à la fin de la création d'une application ou d'un premier parcours utilisable ;
- après tout changement d'écran, de parcours, de formulaire, d'onboarding ou de paiement ;
- dans `/livrer`, avant la porte de sécurité.
On peut aussi le lancer à la main avec `/tester-experience`.

## Les trois niveaux (du moins cher au plus cher)

### 1. Scanner d'expérience du kit (secondes, sans dépendance)
```bash
node .kit/kit.mjs ux            # rapport dans ux/rapport-ux.md et ux/ux-scan.json
node .kit/kit.mjs ux --strict   # code de sortie 1 s'il y a un constat bloquant
```
Il repère dans le code : zoom bloqué, page sans `viewport` ni `lang`, image sans texte alternatif, champ sans libellé, formulaire trop long, demande de notification à l'ouverture, case marketing précochée, fausse urgence et culpabilisation. Ce sont des **indices** à confirmer en ouvrant le fichier.

### 2. Parcours automatisés par profil (minutes)
Pour chaque **tâche principale** de l'app (écrite dans `ux/taches.json`), un test Playwright joue le parcours avec plusieurs profils d'utilisateurs. Modèle prêt à adapter : [templates/parcours-personas.spec.ts](templates/parcours-personas.spec.ts). Profils et seuils : [references/seuils.md](references/seuils.md).

| Profil | Ce que le test simule | Ce qu'il vérifie |
|---|---|---|
| Pressé, petit écran | 320 px de large, pouce | Tâche principale en peu d'étapes, bouton principal visible sans défiler |
| Réseau lent, petit forfait | latence et débit réduits (Chromium) | Retour visuel rapide, pas d'écran blanc, poids de page raisonnable |
| Clavier seul | navigation à la touche Tab | Tout est atteignable, focus visible, ordre logique |
| Mouvement réduit, contraste élevé | `reducedMotion`, `forcedColors` | Rien d'essentiel ne dépend d'une animation ou d'une couleur |
| Zoom 200 % | page agrandie | Pas de texte coupé ni de défilement horizontal |
| Méfiant sur le paiement | lit tout avant de payer | Total, frais et moyens de paiement visibles avant l'étape de paiement ; message clair en cas d'échec |
| Langue et format | `locale` différente | Dates, nombres et devises au bon format |

Si l'app n'a pas encore Playwright, l'agent propose de l'ajouter en dépendance de développement (`npm init playwright@latest`) et attend l'accord ; sans accord, il s'en tient aux niveaux 1 et 3. Si le navigateur ne peut pas se télécharger (réseau filtré), utiliser un Chrome déjà installé : `launchOptions: { executablePath: '/usr/bin/google-chrome' }` dans `playwright.config.ts` (exemple complet : `examples/mini-boutique` du dépôt du kit).

### 3. Panel d'utilisateurs simulés (sous-agents)
Le script [scripts/panel-utilisateurs.mjs](scripts/panel-utilisateurs.mjs) distribue des cartes « profil × tâche » (même graine, mêmes cartes), écrit une consigne par carte, puis compte les réponses. Chaque sous-agent joue **un** utilisateur : il parcourt l'app (navigateur ou code), note où il bloque, ce qu'il n'a pas compris, ce qu'il a aimé et s'il reviendrait.

```bash
P=".agents/skills/tests-experience-automatiques/scripts/panel-utilisateurs.mjs"
node "$P" init --taches ux/taches.json --n 12        # 12 cartes ; --seed pour rejouer
node "$P" consignes                                   # une consigne par carte, par vagues de 6
# lancer un sous-agent par consigne : « Lis <fichier> et suis-le exactement. »
node "$P" verifier && node "$P" bilan                 # ux/panel/resultats.md
```
L'orchestrateur ne répond jamais à la place d'un utilisateur simulé. Les utilisateurs simulés sont trop complaisants : leurs taux de réussite sont des **plafonds** ; ils servent à trouver les blocages et les formulations confuses, pas à prouver que l'app plaît.

## Écrire `ux/taches.json`
```json
{
  "app": "Mini boutique",
  "url": "http://localhost:3000",
  "public": "Clients de Brazzaville qui commandent depuis leur téléphone",
  "taches": [
    { "id": "commander", "but": "Commander deux produits et payer", "succes": "Écran « Paiement confirmé » affiché", "etapes_max": 6 }
  ]
}
```
Trois à cinq tâches suffisent : celles pour lesquelles les gens ont installé l'app.

## Rapport
`ux/rapport-experience.md`, écrit par l'agent :
1. Verdict : `prête`, `corrections ciblées` ou `à retravailler`.
2. Par tâche : réussie ou non par profil, étapes, temps, blocages.
3. Problèmes classés par gravité (échelle de Nielsen : 4 bloquant, 3 majeur, 2 mineur, 1 cosmétique), avec emplacement, principe concerné (`comportement-utilisateurs`), preuve (capture, ligne de test, réponse du panel) et correction proposée.
4. Ce qui fonctionne bien, à garder.
5. Ce qui n'a pas pu être testé et pourquoi.

## Intégration avec founder-skill
Si les skills `founder-consumer` et `founder-pricing` sont présentes (intégrées au kit, ou plugin complet `founder-skill` de Jake Schincariol), l'agent peut, **avant** la construction ou pour une nouvelle offre, faire tester **l'offre** par 100 acheteurs simulés puis en déduire une fourchette de prix ; nos tests évaluent ensuite **l'usage** de l'app construite. Les deux se complètent ; aucun ne remplace de vrais utilisateurs.

## Limites
- Les tests automatiques trouvent les obstacles ; ils ne disent pas si l'app répond à un vrai besoin : pour cela, parler à de vrais utilisateurs (`comportement-utilisateurs`).
- Ne jamais présenter les réponses du panel comme des avis de clients.
- L'agent n'installe rien et ne lance aucun service externe sans accord ; il ne modifie pas le code de l'app, il écrit seulement dans `ux/` et `tests/ux/`.
