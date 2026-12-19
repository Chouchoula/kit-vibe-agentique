# Vérifier qu'un correctif ferme vraiment la faille

Méthode rédigée pour le kit à partir des principes de vérification publiés par le projet Strix (usestrix/strix, Apache-2.0), reformulés.

## Ordre de jugement (ne jamais sacrifier un critère pour un suivant)
1. **Le correctif ferme la faille** sur le chemin signalé.
2. **Il la ferme partout** où le même invariant est en jeu.
3. **Il ne casse pas l'usage légitime.**
4. **Il passe les vérifications du dépôt** (tests, lint, types, build).
5. Seulement ensuite : il est petit et propre.

Un correctif plus court qui ne ferme que la moitié des chemins est un mauvais correctif.

## Avant de modifier
- **Écris l'invariant en une phrase** : « Seul le propriétaire de la commande peut la lire, la modifier ou la supprimer. » Tout le reste se vérifie contre cette phrase.
- **Inventaire de couverture** : liste tous les chemins qui touchent le même invariant. Exemples :
  - secret ou donnée personnelle exposés : tous les autres endroits où la même valeur sort (logs, exports, réponses d'erreur, bundles client) ;
  - course, rejeu, double dépense : tous les chemins qui écrivent la même ressource ;
  - limite manquante : toutes les autres routes qui vérifient la même chose (connexion, réinitialisation, vérification de code).
- **Qui utilise ce code aujourd'hui** : appelants internes, jobs, clients mobiles, intégrations. Ce qui change pour eux doit être su avant le merge.

## Ce que le correctif demande aux autres
Classe-le dans une de ces trois catégories et écris-le dans le rapport :
- **Refuse seulement l'attaquant** : aucun appelant légitime ne change. Idéal.
- **Demande une action à l'exploitant** : nouvelle variable d'environnement, rotation de secret, réglage. Liste-la.
- **Oblige un appelant légitime à changer** : nouveau paramètre, statut HTTP différent. Nomme les appelants et la marche à suivre.

## Les cinq portes de vérification
1. **Applicabilité** : relis le diff final. Rien d'étranger à la faille (pas de refactorisation opportuniste, pas de fichiers générés par erreur).
2. **Fermeture** : rejoue l'opération signalée sur le code corrigé (test automatisé de préférence, ou nouvelle exécution de l'outil qui l'a trouvée : `node .kit/kit.mjs scan`, ou Strix relancé sur la même cible quand l'autorisation est valide). Elle doit échouer, pour la bonne raison.
3. **Couverture** : l'invariant tient sur chaque chemin de l'inventaire.
4. **Comportement conservé** : le cas légitime passe par le même chemin et réussit.
5. **Vérifications du dépôt** : lance-les, ne raisonne pas à leur place.

## Exécution
- Travaille sur une copie (branche ou `git worktree`) ; ne touche pas aux fichiers générés.
- Trouve les commandes du dépôt dans son manifeste et sa CI (`package.json`, `Makefile`, workflows) au lieu de les deviner.
- Lance du plus étroit au plus large : test de la faille, tests du module, suite complète, lint, types, build.
- Chaque échec renvoyé par une vérification retourne dans le correctif. On ne le contourne pas (pas de test désactivé, pas de `// @ts-ignore`).
- Demande une relecture indépendante (agent `reviewer-code` ou humain) avant de proposer le correctif.

## Ce qui disqualifie un correctif
- Il bloque une charge précise au lieu de corriger la cause (liste noire d'une chaîne au lieu d'une requête paramétrée ; route masquée au lieu d'une autorisation vérifiée dans le gestionnaire).
- Il repose sur une garde qui peut céder (bloc d'erreur qui avale l'exception, option désactivable par l'appelant).
- Il protège la route signalée mais pas ses sœurs.
- Il casse un appelant légitime sans le dire.
- Il n'a pas été exécuté.

## Retenir le correctif
Si tu ne peux pas satisfaire les portes 1 à 4, ne propose pas de correctif : décris la cause, les options et ce qui bloque. Un faux correctif donne une fausse assurance.

## Ce que l'exploitant doit faire (section obligatoire du rapport)
- **Nouvelle configuration** : chaque variable, secret ou réglage introduit.
- **Rotation** : pour un secret trouvé dans le code, la rotation passe avant tout le reste ; le supprimer du code ne suffit pas.
- **Décisions de produit** prises faute de mieux : à valider par un humain.
- **Réponses qui changent** : statuts HTTP, messages, formats.
- **Ce qui reste ouvert** : si le correctif ne ferme qu'une partie du constat, le constat reste ouvert pour le reste.

## Enregistrement
Dans `security/findings.json` : `status: "fixed"`, commit, date, `methode_retest` (test, scanner ou Strix et son run), et la catégorie « ce que le correctif demande aux autres ».
