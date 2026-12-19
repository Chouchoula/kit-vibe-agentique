# Motifs trompeurs (dark patterns) : liste de contrôle

Le terme a été créé en 2010 par Harry Brignull (site deceptive.design). La recherche (taxonomie de Gray, Santos, Bielova et Mildner, 2024) en recense des dizaines de variantes. Plusieurs régimes juridiques les visent, notamment dans l'Union européenne (règlement sur les services numériques, droit de la consommation, RGPD pour le consentement) et aux États-Unis (Federal Trade Commission). Ce n'est pas un avis juridique : en cas de doute, demander à un juriste.

Pour chaque motif : à quoi le reconnaître, et ce qu'il faut faire à la place. Les lignes marquées 🔎 sont aussi repérées par `node .kit/kit.mjs ux`.

| Motif | Signe | À la place |
|---|---|---|
| Piège à abonnement (« roach motel ») | S'inscrire en un clic, résilier par téléphone ou en six écrans | Résiliation dans l'app, en autant d'étapes que l'abonnement |
| Coûts cachés | Frais, taxes ou livraison ajoutés à la dernière étape | Total visible dès le panier |
| Article glissé dans le panier | Assurance, don ou option ajoutés sans action | Option proposée, décochée |
| Case précochée 🔎 | Newsletter, partenaires, partage de données cochés d'office | Case décochée, consentement explicite |
| Culpabilisation 🔎 | « Non merci, je n'aime pas économiser » | Bouton neutre : « Non merci » |
| Fausse urgence ou rareté 🔎 | Compte à rebours qui recommence, « Plus que 2 ! » inventé | Seulement des stocks et délais réels |
| Insistance | La même demande (notation, notifications, abonnement) à chaque ouverture | Demander une fois, au bon moment, et respecter le refus |
| Publicité déguisée | Annonce qui ressemble à un contenu ou à un bouton de l'app | Publicité clairement étiquetée |
| Question piège | Double négation, bouton principal qui fait l'inverse de ce qu'on attend | Formulation positive, bouton = action annoncée |
| Continuité forcée | Essai gratuit qui devient payant sans rappel | Rappel avant le premier prélèvement, résiliation facile |
| Obstruction à la vie privée | Accepter tout en un clic, refuser en dix | « Refuser » aussi visible et aussi simple que « Accepter » |
| Spam d'amis | Accès aux contacts pour « trouver vos amis » puis messages en votre nom | Invitation envoyée par l'utilisateur lui-même, contenu montré |
| Comparaison empêchée | Prix au poids ou par mois rendus incomparables | Prix unitaire et total clairs |

Ce qui n'est **pas** un motif trompeur : une valeur par défaut utile à l'utilisateur, un rappel qu'il a demandé, une offre de lancement datée et réelle, une confirmation avant une action irréversible.
