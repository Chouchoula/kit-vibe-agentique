---
name: motion-micro-interactions
description: Concevoir des animations et micro-interactions utiles - durées, courbes d'accélération, transitions d'écran, retours d'action, chargements, respect de prefers-reduced-motion, performance (transform et opacity) en CSS, Framer Motion, React Native Reanimated et Flutter. À utiliser pour ajouter du mouvement ou corriger des animations gênantes.
---

# Mouvement et micro-interactions

## Pourquoi animer
Une animation doit **expliquer** quelque chose : d'où vient un élément, où il va, ce qui a changé, que l'action a été prise en compte. Une animation décorative qui ne sert pas l'utilisateur est un coût (attente, distraction, batterie).

## Durées de référence
| Type | Durée |
|---|---|
| Retour de bouton, survol, interrupteur | 100–150 ms |
| Petite apparition (info-bulle, menu) | 150–200 ms |
| Transition de composant (accordéon, feuille) | 200–300 ms |
| Transition d'écran | 250–400 ms |
Au-delà de 500 ms, l'interface paraît lente. Sur mobile, privilégier le bas de ces fourchettes.

## Courbes d'accélération
- Entrée d'un élément : décélération (ease-out) — il arrive vite puis se pose.
- Sortie : accélération (ease-in), plus courte que l'entrée.
- Déplacement à l'écran : ease-in-out.
- Jamais d'animation linéaire pour un mouvement d'interface (réservé aux rotations continues).
- Ressorts (spring) pour les gestes : ils suivent naturellement la vitesse du doigt.

## Micro-interactions utiles
- Bouton : état pressé immédiat, puis indicateur de chargement dans le bouton, puis succès.
- Ajout à une liste : l'élément apparaît à sa place réelle ; suppression avec possibilité d'annuler.
- Champ : validation douce (coche) à la sortie du champ, secousse légère seulement pour une erreur répétée.
- Tirer pour actualiser, glisser pour archiver : retour visuel proportionnel au geste.
- Squelettes de chargement qui reprennent la forme du contenu.

## Performance
- Animer uniquement `transform` et `opacity` (pas `width`, `height`, `top`, `left`, `box-shadow` en continu).
- 60 images/s minimum ; tester sur un téléphone modeste.
- React Native : Reanimated (fil d'interface) plutôt qu'Animated sur le fil JavaScript pour les gestes ; Flutter : animations implicites d'abord.

## Accessibilité
- Respecter `prefers-reduced-motion` (web) et le réglage « Réduire les animations » (iOS/Android) : remplacer les déplacements par des fondus ou des changements instantanés.
- Aucun clignotement de plus de 3 fois par seconde ; pas de défilement automatique sans pause.
- L'information ne doit jamais dépendre uniquement d'une animation.

## Exemple CSS
```css
.toast { transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

## Règles
Une animation par intention ; durées et courbes définies comme jetons dans le système de design ; vérification avec le mouvement réduit activé.
