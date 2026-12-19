# Profils et seuils de départ

Seuils à ajuster au projet ; les écrire dans `ux/taches.json` (`etapes_max`) ou en tête des tests.

| Mesure | Seuil de départ | Pourquoi |
|---|---|---|
| Étapes jusqu'à la tâche principale | ≤ `etapes_max` de la tâche (souvent 3 à 6) | chaque étape fait perdre des utilisateurs |
| Retour visuel après une action | < 400 ms | seuil de Doherty |
| Premier affichage utile sur réseau lent | < 3 s | au-delà, beaucoup abandonnent |
| Champs d'un formulaire d'achat | ≤ 8 | recherche de Baymard Institute |
| Cible tactile | ≥ 44 × 44 px CSS | Apple 44 pt, Android 48 dp, WCAG 2.2 (24 px minimum) |
| Défilement horizontal à 320 px ou zoom 200 % | aucun | WCAG 1.4.10 (reflow) |
| Erreurs dans la console pendant un parcours | 0 | une erreur cache souvent un blocage |
| Demande de notification au premier lancement | aucune | cause d'agacement et de désinstallation |
| Total et frais visibles avant paiement | oui | coût découvert tard = abandon |

## Profils du panel (cartes)
Le script mélange ces profils avec les tâches. On peut en ajouter dans `ux/taches.json` (`profils`).

| id | Profil | Contexte |
|---|---|---|
| presse | Pressé | 2 minutes entre deux rendez-vous, lit en diagonale |
| novice | Novice numérique | utilise surtout WhatsApp, peur de « casser » quelque chose |
| reseau-lent | Réseau lent | 3G instable, petit forfait de données |
| entree-de-gamme | Téléphone modeste | écran 5 pouces, peu de stockage |
| une-main | Une main | dans les transports, téléphone tenu d'une main |
| lecteur-ecran | Lecteur d'écran | non-voyant, VoiceOver ou TalkBack |
| malvoyant | Vue basse | police agrandie, zoom 200 % |
| mefiant | Méfiant | a déjà été arnaqué en ligne, lit tout avant de payer |
| langue-seconde | Langue seconde | lit le français lentement |
| habitue | Habitué | revient chaque semaine, veut aller vite |
| interrompu | Interrompu | reçoit un appel au milieu du parcours |
| daltonien | Daltonien | ne distingue pas rouge et vert |
