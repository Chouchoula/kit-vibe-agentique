---
name: comportement-utilisateurs
description: Comprendre ce que les utilisateurs d'une application aiment, ce qui les fait revenir et ce qui les fait partir (valeur rapide, effort, confiance, habitudes, notifications, prix affiché), et le transformer en exigences mesurables pour concevoir ou tester une app, sans motifs trompeurs. À utiliser pour cadrer un parcours, revoir un onboarding ou un tunnel d'achat, préparer des tests utilisateurs ou interpréter des chiffres de rétention.
---

# Comportement des utilisateurs

## Le principe
Les gens n'utilisent pas une application pour elle-même : ils l'**engagent pour accomplir une tâche** dans leur vie (se faire livrer, payer une cotisation, apprendre). Ils restent si la tâche se fait vite, sans effort et sans mauvaise surprise ; ils partent, souvent sans rien dire, dès que l'app coûte plus qu'elle ne rapporte (temps, données, stockage, attention, argent, confiance). Chaque règle ci-dessous est formulée pour être **vérifiable** par un test automatique ou une revue, voir `tests-experience-automatiques`.

Ordres de grandeur à garder en tête (vérifiés le 19 décembre 2026, voir [references/sources.md](references/sources.md)) :
- La rétention médiane d'une app mobile tourne autour de 25 % le lendemain de l'installation, 8 % à 7 jours et 4 % à 30 jours, avec de fortes différences selon la catégorie. Le premier jour décide de presque tout.
- Plus d'une app installée sur deux est désinstallée dans les 30 jours. Raisons les plus citées : on ne s'en sert plus, le manque de stockage, trop de publicité, trop de notifications, des plantages et de la lenteur.
- En achat en ligne, environ 7 paniers sur 10 sont abandonnés. Hors simple curiosité, les causes évitables les plus citées sont : manque de confiance pour payer, création de compte obligatoire, tunnel trop long, erreurs, coût total découvert trop tard, pas assez de moyens de paiement.

## Ce que les utilisateurs aiment (et comment le vérifier)

| Ce qu'ils aiment | Exigence vérifiable |
|---|---|
| **Obtenir de la valeur tout de suite** (le « moment déclic ») | La tâche principale est faisable dès la première session, sans compte si possible ; mesurer le nombre d'écrans et le temps jusqu'au premier résultat utile. |
| **Peu d'effort** | Moins de choix par écran (loi de Hick), champs réduits au strict nécessaire (un tunnel d'achat peut tenir en 7 à 8 champs), saisie aidée (`autocomplete`, bon clavier, valeurs par défaut honnêtes). |
| **Ce qu'ils connaissent déjà** (loi de Jakob) | Conventions de la plateforme respectées : retour, navigation, gestes, icônes standard. |
| **La rapidité** | Réponse visible à chaque action en moins de 400 ms (seuil de Doherty) ; état de chargement au-delà ; app légère (le stockage est une cause de désinstallation). |
| **Savoir où ils en sont et garder le contrôle** | Progression visible, annulation et retour possibles, rien d'irréversible sans confirmation (heuristiques de Nielsen). |
| **La confiance, surtout pour l'argent et les données** | Coût total, frais et délais affichés **avant** de payer ; moyens de paiement locaux ; politique de remboursement claire ; permissions demandées au moment où elles servent, avec la raison. |
| **Des erreurs qui aident** | Message qui dit ce qui s'est passé, si l'argent a été débité ou non, et quoi faire ; saisie conservée. |
| **Une belle fin** (règle du pic et de la fin) | Écran de succès clair, reçu partageable, prochaine étape proposée ; les moments forts et la fin d'un parcours marquent le souvenir. |
| **Des messages utiles, rares et choisis** | Pas de demande de notification au premier lancement ; chaque notification apporte une information attendue ; réglages fins et désinscription en un geste. |
| **Être traités en adultes** | Aucun motif trompeur (voir plus bas) : résilier aussi facilement que s'abonner, pas de fausse urgence, pas de case précochée. |

Détails, mécanismes psychologiques et seuils : [references/principes-et-mesures.md](references/principes-et-mesures.md).

## Habitudes : oui, mais au service de l'utilisateur
Une habitude se forme quand un déclencheur (externe puis interne : ennui, besoin, rappel utile) mène à une action **facile**, suivie d'une récompense et d'un petit investissement de l'utilisateur (préférences, contenu, historique) qui rend la fois suivante meilleure. Le modèle comportemental de BJ Fogg le résume : un comportement arrive quand **motivation, capacité et incitation** sont réunies au même moment ; quand ça ne marche pas, on rend d'abord l'action plus facile, avant de pousser plus fort.

Garde-fou éthique, à appliquer avant toute mécanique d'habitude : l'équipe utiliserait-elle elle-même ce produit, et améliore-t-il réellement la vie de l'utilisateur ? Si la réponse est non, c'est de la manipulation, pas du design.

## Motifs trompeurs : interdits
Les « dark patterns » (motifs trompeurs) font faire à l'utilisateur ce qu'il n'aurait pas choisi : abonnement impossible à résilier, coûts ajoutés à la dernière étape, fausse rareté, case marketing précochée, culpabilisation (« Non merci, je préfère payer plus cher »), publicité déguisée, demandes répétées, partage de contacts sous prétexte. Ils font fuir, abîment la confiance et sont **sanctionnés par la loi** dans plusieurs pays (Union européenne, États-Unis, entre autres). Liste à vérifier : [references/motifs-trompeurs.md](references/motifs-trompeurs.md). Le scanner `node .kit/kit.mjs ux` en repère certains dans le code.

## Écouter les vrais utilisateurs
Rien ne remplace de vraies personnes. Règles d'entretien (d'après *The Mom Test* et la conférence de Y Combinator sur le sujet) : parler de leur vie, pas de ton idée ; demander des faits passés précis (« la dernière fois que… »), jamais « est-ce que vous utiliseriez… ? » ; écouter plus que parler ; demander ce qui est le plus pénible aujourd'hui et ce qu'ils ont déjà essayé. Pour mesurer l'adéquation au marché, la question de Sean Ellis : « Seriez-vous très déçu si ce produit disparaissait ? » ; viser au moins 40 % de « très déçu ».

Les utilisateurs simulés (panels d'agents) sont utiles pour trouver des objections, des blocages et des formulations confuses, mais ils sont trop complaisants : leurs taux sont des **plafonds**, jamais des preuves ni des témoignages.

## Mesurer
- **Activation** : part des nouveaux utilisateurs qui atteignent le moment déclic pendant la première session.
- **Rétention** à J1, J7, J30, comparée à **sa catégorie** et à ses propres cohortes, pas à un chiffre universel.
- **Tunnel** : taux de passage à chaque étape, et où l'on abandonne.
- **Signaux qualitatifs** : avis des stores, tickets de support, enregistrements de sessions (avec consentement).

## Avec les autres skills et agents
- `tests-experience-automatiques` et l'agent `testeur-experience` : transforment ces exigences en tests lancés automatiquement quand l'app est créée ou modifiée.
- `founder-consumer` et `founder-pricing` (skills tierces de Jake Schincariol, MIT) : panel de 100 acheteurs simulés et fourchette de prix, pour tester **l'offre** avant de construire ; nos tests évaluent **l'usage** de l'app construite.
- `design-ux-utilisabilite`, `design-mobile-app`, `ux-writing-microcopy`, `accessibilite-ux`, `paiements-agregateurs` pour la conception détaillée.

## Limites
Les chiffres de référence varient selon la catégorie, le pays et la source : vérifie-les à jour avant de les citer. Les principes psychologiques décrivent des tendances, pas des lois : on les confirme par des tests avec de vrais utilisateurs.
