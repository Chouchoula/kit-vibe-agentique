# Calibrer la gravité et clore un constat honnêtement

Méthode rédigée pour le kit à partir des principes d'analyse publiés par le projet Strix (usestrix/strix, Apache-2.0). Ce texte est une reformulation : aucune technique d'attaque n'y figure.

## 1. Trois façons de clore un candidat, pas deux

Chaque piste examinée finit dans **un** de ces états, écrit dans `security/findings.json` :

| État | Statut dans le kit | Condition |
|---|---|---|
| Faille démontrée | `confirmed` | Entrée contrôlée par l'attaquant, chemin, contrôle absent ou cassé, effet : les quatre sont établis. |
| Écartée | `false_positive` | Tu **nommes le contrôle** (fichier:ligne, ou réglage précis) et tu montres qu'il s'applique sur **tous** les chemins atteignables, **avant** l'effet dangereux, sans branche qui échoue en laissant passer. Champ `controle` obligatoire. |
| Preuve manquante | `potential` | Tout le reste. C'est un résultat normal et utile, pas un échec. Écris précisément ce qui manque dans `preuve_manquante`. |

Le piège à éviter : lire du code, ressentir un doute, puis fermer la piste « pour faire propre ». C'est une preuve manquante déguisée en `false_positive`, et c'est ainsi que de vraies failles passent.

## 2. Ce qui ne suffit PAS pour écarter un candidat

- **La confiance générale dans une bibliothèque** (« l'ORM protège », « le framework échappe ») : il faut vérifier *cet* appel, avec *ces* arguments, dans *ce* contexte. Un échappement HTML ne protège pas un contexte JavaScript ; une fonction qui joint des chemins ne vérifie pas qu'on reste dans un dossier.
- **Un contrôle placé sur un autre chemin** : le middleware de la route principale ne protège pas la route sœur, le job en tâche de fond, le point d'accès d'administration ou un autre protocole (WebSocket, file de messages).
- **Un contrôle au mauvais moment** : vérification de propriété *après* avoir lu et renvoyé l'objet, validation *après* une redirection. C'est un défaut d'ordre, pas une protection.
- **Un contrôle qui peut céder** : réglage de sécurité dans un bloc d'erreur qui avale l'exception, liste d'autorisation vide par défaut, option que l'appelant peut remplacer.
- **Un site d'appel voisin correctement protégé** : il ne dit rien des autres appels de la même fonction. Chaque instance atteignable est jugée séparément.
- **L'absence d'information** (« je n'ai pas trouvé d'appelant », « je n'ai pas pu lancer le service ») : c'est une preuve manquante, jamais une preuve d'innocuité.
- **La difficulté** (build en échec, identifiants absents) : note la lacune et passe au candidat suivant.
- **« Un opérateur pourrait le configurer »** : seul compte ce qui est livré et atteignable.
- **« C'est interne / réservé aux admins »** : cela **baisse la gravité**, cela ne supprime pas le constat.

## 3. Ce qui PERMET d'écarter

- L'attaque a été tentée dans le périmètre autorisé, elle a échoué, et tu sais **pourquoi** (pas seulement « réponse 403 »).
- Le contrôle est nommé, localisé, et couvre tous les chemins vers l'effet.
- L'effet n'est pas dangereux dans ce contexte, et tu dis ce qui le rend inerte.
- L'entrée ne vient pas de l'attaquant : tu as remonté son origine au lieu de le supposer.

Un contrôle négatif rend la clôture solide : la requête qui *devrait* passer si la faille existait est bloquée, alors qu'une variante bénigne passe. Cela distingue « le contrôle fonctionne » de « le point d'accès est cassé pour une autre raison ».

## 4. Avant de déposer un constat : plaider l'autre camp

1. Cherche sérieusement la meilleure raison pour laquelle ce n'est **pas** exploitable, ou moins grave : garde oubliée, contexte de déploiement, précondition supposée.
2. Écris le résultat dans `contre_preuve` : la contrainte trouvée et pourquoi elle ne neutralise pas le constat, ou la liste de ce que tu as vérifié (pas seulement « rien »).
3. Fixe `confiance` honnêtement : preuve exécutée sur une cible réelle = `haute` ; trace statique complète non exécutée = `moyenne` au mieux, avec la lacune nommée.
4. Indique dans `ce_qui_changerait_la_gravite` l'élément concret qui la ferait monter ou descendre (« si cette route est exposée sans authentification sur Internet, passer en critique »).

Une trace complète source → contrôle → effet, sans exécution possible, reste un constat valable en `potential` avec confiance moyenne ou faible. Ne sont **pas** des constats : une alerte d'outil sans trace, ou « ce motif est souvent dangereux » sans entrée identifiée.

## 5. Calibrer la gravité

**Critique** : prise de contrôle ou fuite massive sans privilège préalable ni interaction de la victime, démontrée (exécution de code sur le serveur, contournement complet de l'authentification, lecture ou écriture de toutes les données d'autres clients, secret de production exposé).

**Élevée** : impact important mais limité par une condition réaliste (compte ordinaire requis, accès aux données d'un autre client, élévation de privilège vers admin).

**Moyenne** : XSS stocké dans un contexte limité, CSRF sur une action qui compte, défaut d'autorisation sur des objets peu sensibles, fuite d'information qui facilite une attaque suivante, ou version grave bloquée par une contrainte réelle confirmée.

**Faible / information** : en-têtes manquants, attributs de cookies, messages d'erreur bavards, redirection ouverte sans fuite de jeton, énumération sans impact démontré, défense en profondeur sans chemin d'exploitation.

### Presque jamais élevé ou critique sans circonstances démontrées
Self-XSS et clickjacking sur action anodine ; en-têtes, cookies, réglages TLS ; redirection ouverte seule ; « grave si on enchaîne plusieurs hypothèses non prouvées » ; tout ce qui exige déjà un accès admin, shell ou physique ; une faiblesse de session qui suppose que l'attaquant détient déjà un secret de la victime, sauf si le même constat montre comment l'obtenir ; une énumération qui confirme seulement qu'un compte existe.

### Baisser, ne pas supprimer
Une contrainte confirmée réduit la gravité, et le rapport le dit. Une information manquante sur l'exposition réduit la **confiance**, pas le plancher de gravité : « je n'ai pas pu confirmer l'exposition Internet » n'équivaut pas à « c'est interne ».

### Liste de contrôle pour élevé et critique (tout doit être vrai, sinon descendre d'un cran)
- [ ] Chemin d'attaque réaliste et dans le périmètre, sans compromission préalable non prouvée.
- [ ] Position d'attaquant réellement accessible ; les métriques CVSS « privilèges requis » et « complexité » le reflètent.
- [ ] Impact matériel et démontré : « C:H / I:H » signifie lecture ou écriture large, pas un seul enregistrement.
- [ ] Le plaidoyer de l'autre camp n'a trouvé aucune contrainte qui limite l'exploitation, ou tu expliques pourquoi elle ne tient pas.
- [ ] L'atteignabilité repose sur une preuve, pas sur une supposition de déploiement.
- [ ] Tu défendrais cette note devant le client.

Quand ton intuition et le score CVSS divergent, corrige la métrique mal réglée (souvent privilèges, complexité ou impact), pas le résultat.

## 6. Couverture : dire ce qui a été vu

Un rapport qui ne liste que les failles ne permet pas de distinguer une zone vérifiée d'une zone jamais visitée. Pour chaque surface (route, module, catégorie OWASP), indique : `confirmed`, `false_positive` (avec contrôle), `potential` (avec lacune), « examiné sans constat », ou « non applicable » (avec raison). Une clôture n'est pas définitive : si un nouvel élément contredit un `false_positive`, rouvre-le en notant ce qui a changé.

## Champs ajoutés au format des constats

```json
{
  "status": "false_positive",
  "controle": "src/api/orders.ts:42 — requireOwner() appelé avant la lecture, sur GET, PATCH et DELETE",
  "contre_preuve": "Routes /admin/orders et job export-orders vérifiés : même garde.",
  "confiance": "haute",
  "preuve_manquante": "",
  "ce_qui_changerait_la_gravite": ""
}
```
