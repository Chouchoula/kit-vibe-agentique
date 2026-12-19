# Recettes visuelles — techniques précises

Fichier de référence de la skill `design-ui-fondamentaux`. À lire quand un problème précis se pose ; chaque recette dit **quand** l'utiliser.
Sources d'apprentissage : voir `docs/SOURCES-APPRENTISSAGE.md` du kit (conférences de Steve Schoger, vidéos de Kole Jain, Laws of UX, etc.). Textes reformulés, pas de citation.

## Couleur
| Problème | Recette |
|---|---|
| Je ne sais pas quelles couleurs choisir | Partir d'une seule couleur principale (la marque), puis construire sa gamme de 9–10 nuances du très clair au très foncé. Ajouter une couleur d'accent seulement si nécessaire. S'inspirer de sites réels de qualité plutôt que de piocher au hasard dans un sélecteur. |
| Trop de couleurs presque identiques dans le CSS | Palette **contrainte** : remplacer les dizaines de gris et de rouges voisins par les nuances de la gamme. |
| Texte secondaire sur fond coloré | Ne pas utiliser de gris ni réduire l'opacité (rendu terne). Prendre une teinte **de la couleur du fond**, plus claire (fond foncé) ou plus foncée (fond clair). |
| Éclaircir une couleur sans la délaver | Tourner légèrement la teinte vers une teinte naturellement plus lumineuse (bleu → cyan, rouge → orange) au lieu de seulement monter la luminosité. Idem pour assombrir (vers bleu/violet). |
| Bouton jaune ou vert illisible avec texte blanc | Inverser : fond vif, texte **foncé de la même teinte** (jaune → texte brun-orangé foncé). |
| Badge ou alerte | Fond très clair + texte foncé de la même teinte (ex. fond rouge 100, texte rouge 800) : plus lisible et plus discret que blanc sur rouge vif. |
| Interface terne | « Les gris n'ont pas besoin d'être gris » : saturer légèrement les gris vers le bleu (ambiance froide) ou le brun/jaune (chaude). Augmenter un peu la saturation des nuances très claires et très foncées pour garder la même température. |
| Couleurs d'état | Sens stable : bleu = information/confiance, vert = succès, jaune/orange = avertissement, rouge = danger. La couleur sert un but, pas la décoration. |
| Vérifier un contraste | `node scripts/contraste.mjs "<texte>" "<fond>" --corriger` (4,5:1 texte normal, 3:1 grand texte et éléments d'interface). |

## Typographie
- Applications : la police système est un excellent choix. Pages marketing : une police plus personnelle peut se justifier.
- Choisir une police d'interface : sans empattement, adaptée aux paragraphes, ni trop grasse ni trop étroite ou large, grande hauteur d'x (plus lisible à l'écran), formes géométriques douces si le ton est amical.
- Une seule famille suffit presque toujours.
- Nombre de tailles : environ 6 au maximum pour un site ; pour un tableau de bord, plage plus resserrée (rarement au-delà de 24 px).
- **Grands titres** : resserrer l'espacement des lettres de −2 % à −3 % et l'interligne à 110–120 % : effet professionnel immédiat.
- Une police change de « poids visuel » : après un changement de police, réajuster tailles et graisses.

## Hiérarchie et contenu
- Les titres de section qui ne font qu'étiqueter (en-têtes de tableau, colonnes de pied de page) : petits, gras, en capitales, couleur atténuée. Ils soutiennent le contenu au lieu de lui voler l'attention.
- **Supprimer les libellés évidents** : un montant avec sa devise ou une adresse web n'a pas besoin de « Prix : » ou « Site : ». On gagne la liberté de mettre en valeur l'information importante.
- Dans un tableau comparatif, ne pas répéter le libellé dans chaque colonne : ajouter une **colonne de libellés**.
- Regrouper les informations secondaires sous l'information principale, en plus petit et plus clair.
- Utiliser les icônes et l'alignement pour exprimer une relation (départ → arrivée) au lieu de mots.
- Rendre l'élément le plus important **différent** du reste (taille, couleur, position) : c'est cette différence qui crée la hiérarchie (effet d'isolement).

## Espace et mise en page
- Commencer avec **trop** d'espace, puis réduire.
- La navigation n'a pas besoin d'être enfermée dans une barre : posée sur le fond, elle respire ; une fine bordure translucide suffit à la délimiter.
- Une section trop haute : utiliser l'espace horizontal en la découpant en colonnes.
- Alterner la couleur de fond des grandes sections d'une page marketing pour les distinguer (éventuellement un motif discret).
- Grilles de 12 colonnes et multiples de 4/8 : des guides utiles pour le contenu répétitif et le responsive, pas des lois.

## Formulaires
- **Largeur d'un champ = longueur attendue** de la saisie (code postal court, adresse longue).
- Hauteur des champs généreuse : 40 à 48 px.
- Champ sur fond blanc peu visible : léger fond gris-blanc dans le champ, sans qu'il paraisse désactivé.
- Icônes dans les champs : couleur plus douce que le texte (une icône pleine paraît plus lourde que du texte de même couleur). Ne jamais remplacer le libellé par l'icône.
- Remplacer les cases à cocher, boutons radio et flèches de sélection du navigateur par des versions cohérentes avec le reste de l'interface.
- Texte d'exemple (placeholder) plus clair que la valeur saisie, mais encore lisible.

## Boutons et liens
- Quatre états minimum : normal, survol, pressé, désactivé ; plus chargement si l'action prend du temps.
- Bouton secondaire : fond doux de la couleur du texte plutôt que contour seul ou bouton plein.
- Proportion confortable : largeur de remplissage horizontale ≈ 2 × la verticale.
- Lien qui doit paraître cliquable : couleur de la marque + petit chevron (›) plutôt qu'un soulignement épais.
- Bouton « fantôme » : sans fond jusqu'au survol (navigation latérale, action secondaire).
- Toute action produit une réponse visible ; une micro-interaction confirme le résultat (ex. « Copié » qui apparaît après la copie).

## Profondeur
- Échelle de 4–5 ombres : petite (boutons, champs), moyenne (menus déroulants), grande (panneaux importants), très grande (fenêtres modales). Plus l'ombre est grande, plus l'élément paraît proche.
- Une ombre réaliste a **deux couches** : une courte, sombre et nette (lumière ambiante) + une longue, douce et décalée vers le bas (lumière directe). Pour un élément très élevé, adoucir la couche directe (étalement négatif).
- Si l'ombre est la première chose qu'on remarque, elle est trop forte : baisser l'opacité, augmenter le flou.
- Les éléments plus clairs paraissent plus proches : un panneau blanc sur fond gris clair « flotte ».
- Chevaucher deux sections (marge négative) crée de la profondeur sans décor.
- Mode sombre : pas d'ombres visibles ; la profondeur vient de surfaces **plus claires** que le fond. Bordures moins contrastées, couleurs vives désaturées. Fonds possibles : bleu nuit, mais aussi violets, rouges ou verts très foncés.

## Images
- Texte sur photo : voile semi-transparent ; ou désaturer la photo et la teinter avec la couleur de la marque (mode « produit/multiply ») ; ou dégradé linéaire qui part de l'image et rejoint un fond lisible ; éventuellement flou progressif.
- Images de proportions différentes dans des cartes : cadre de taille fixe et recadrage automatique (`object-fit: cover` / `background-size: cover`).
- Des cartes cliquables (comme les annonces d'hébergement ou de vidéos) n'ont pas besoin d'un bouton : l'image et le titre suffisent.
- Icônes petites et peu détaillées : ne pas les agrandir ; les garder à leur taille et les placer dans un cercle de couleur pour leur donner du poids.
- Taille d'icône ≈ hauteur de ligne du texte voisin.

## Tableaux
- Texte aligné à gauche ; montants et parfois dates alignés à **droite**, avec chiffres tabulaires (`font-variant-numeric: tabular-nums`).
- Moins de bordures : rayures alternées ou simple espacement.
- Généreuse hauteur de ligne (≈ 48–60 px pour des données denses mais lisibles).
- Lignes de titre de section : fond gris léger, sans bordure, un peu moins hautes.
- Sur mobile : défilement horizontal avec un indice visuel (colonne coupée, fondu), ou accordéons par section ; prototyper pour choisir.

## Navigation et défilement
- Éviter le « détournement du défilement » (scroll jacking) sur une page d'information : il gêne la lecture et les tableaux.
- Des onglets doivent **changer la vue**, pas faire défiler la page ; un seul onglet est mis en valeur (pas un arc-en-ciel de couleurs).
- Ce qui est important et urgent (échéance, solde) peut rester visible au défilement.
