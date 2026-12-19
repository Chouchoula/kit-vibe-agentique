# Principes psychologiques et mesures

Formulations originales, inspirées des sources listées dans [sources.md](sources.md). Chaque principe est suivi de ce qu'un test ou une revue peut vérifier.

## Attention et effort
| Principe | Ce que ça veut dire | À vérifier |
|---|---|---|
| Loi de Hick | Plus il y a d'options, plus on met de temps à choisir, et plus on renonce. | Une action principale par écran ; au plus 5 à 7 options visibles dans un menu ; choix avancés repliés. |
| Charge cognitive | La mémoire de travail est petite. | Reconnaître plutôt que se rappeler : options visibles, valeurs remplies, rien à retenir d'un écran à l'autre. |
| Loi de Fitts | Une cible petite ou éloignée est lente et ratée. | Cibles tactiles d'au moins 44 × 44 points (iOS) ou 48 × 48 dp (Android), actions principales dans la zone du pouce. |
| Loi de Tesler | La complexité ne disparaît pas : soit l'app la porte, soit l'utilisateur. | Ce que l'app peut déduire (pays, devise, opérateur, format de date) n'est pas demandé. |
| Seuil de Doherty | En dessous d'environ 400 ms, l'échange paraît fluide. | Retour visuel à chaque action en moins de 400 ms ; squelette ou indicateur au-delà ; mesures réelles sur téléphone d'entrée de gamme et réseau lent. |

## Perception et mémoire
| Principe | Ce que ça veut dire | À vérifier |
|---|---|---|
| Effet esthétique-utilisabilité | Une interface soignée paraît plus facile et on lui pardonne plus. | Revue `auditeur-design` ; mais un beau design ne remplace pas un test de tâche. |
| Règle du pic et de la fin | On juge une expérience sur son moment le plus fort et sur sa fin. | Écran de succès soigné ; moment le plus pénible (paiement, attente) raccourci et expliqué. |
| Effet de position sérielle | On retient mieux le début et la fin d'une liste. | Actions clés en premier et en dernier dans la navigation. |
| Effet Von Restorff | Ce qui se distingue est remarqué. | Un seul bouton principal mis en valeur par écran. |
| Effet Zeigarnik / gradient d'objectif | Une tâche commencée et une progression visible motivent à finir. | Barre de progression honnête, profil « complété à 60 % » seulement si c'est utile à l'utilisateur. |

## Décision et confiance
| Principe | Ce que ça veut dire | À vérifier |
|---|---|---|
| Coût total découvert tard | Un frais ajouté à la fin est vécu comme une tromperie et fait abandonner. | Total, frais, taxes et délai visibles avant l'étape de paiement. |
| Aversion à la perte | Perdre pèse plus que gagner. | Brouillons et paniers conservés ; avertir avant de perdre une saisie ; ne jamais l'utiliser pour faire peur. |
| Preuve sociale | On imite ce que font des gens comme soi. | Avis et chiffres **réels**, datés ; jamais inventés. |
| Engagement progressif | Un premier petit pas facilite les suivants. | Demander l'effort (compte, permissions, paiement) **après** avoir montré la valeur. |
| Valeur par défaut | La plupart gardent le réglage proposé. | Défauts dans l'intérêt de l'utilisateur ; rien de payant, de public ou de marketing activé par défaut. |

## Habitude et rétention
| Élément | À vérifier |
|---|---|
| Déclencheur | Le rappel arrive au moment où l'utilisateur en a besoin (fin de mois pour une cotisation, heure du trajet pour une course), avec un réglage de fréquence. |
| Action | La tâche répétée prend un geste ou deux depuis l'ouverture. |
| Récompense | Le résultat utile est visible immédiatement (reçu, statut, progrès). |
| Investissement | Ce que l'utilisateur ajoute (favoris, adresses, historique) améliore la fois suivante et reste exportable. |

## Indicateurs et seuils de départ
| Indicateur | Repère | Remarque |
|---|---|---|
| Rétention J1 / J7 / J30 | médiane toutes catégories autour de 25 % / 8 % / 4 % (2026) | comparer à sa catégorie et à ses cohortes |
| Champs d'un tunnel d'achat | 7 à 8 champs suffisent dans la plupart des cas | mesuré par les tests de Baymard Institute |
| Temps de réponse à une action | < 400 ms | au-delà, indicateur de chargement |
| Satisfaction d'une tâche | question unique « Cette tâche était-elle facile ? » de 1 à 7 | après chaque test de tâche |
| Adéquation au marché | ≥ 40 % de « très déçu » à la question de Sean Ellis | sur des utilisateurs actifs réels |
