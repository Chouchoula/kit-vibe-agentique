---
name: motion-micro-interactions
description: Design useful animations and micro-interactions - durations, easing curves, screen transitions, action feedback, loading, respecting prefers-reduced-motion, performance (transform and opacity) in CSS, Framer Motion, React Native Reanimated and Flutter. Use to add motion or fix annoying animations.
---

# Motion and micro-interactions

## Why animate
An animation must **explain** something: where an element comes from, where it goes, what changed, that the action was registered. A decorative animation that does not serve the user is a cost (waiting, distraction, battery).

## Reference durations
| Type | Duration |
|---|---|
| Button feedback, hover, switch | 100–150 ms |
| Small appearance (tooltip, menu) | 150–200 ms |
| Component transition (accordion, sheet) | 200–300 ms |
| Screen transition | 250–400 ms |
Beyond 500 ms, the interface feels slow. On mobile, favour the low end of these ranges.

## Easing curves
- An element entering: deceleration (ease-out) — it arrives fast, then settles.
- Leaving: acceleration (ease-in), shorter than the entrance.
- Moving across the screen: ease-in-out.
- Never a linear animation for interface movement (reserved for continuous rotations).
- Springs for gestures: they naturally follow the finger's speed.

## Useful micro-interactions
- Button: immediate pressed state, then a loading indicator inside the button, then success.
- Adding to a list: the item appears in its real place; deletion with a way to undo.
- Field: gentle validation (check mark) when leaving the field, a light shake only for a repeated error.
- Pull to refresh, swipe to archive: visual feedback proportional to the gesture.
- Loading skeletons that match the shape of the content.

## Performance
- Animate only `transform` and `opacity` (not `width`, `height`, `top`, `left` or `box-shadow` continuously).
- 60 frames per second minimum; test on a modest phone.
- React Native: Reanimated (UI thread) rather than Animated on the JavaScript thread for gestures; Flutter: implicit animations first.

## Accessibility
- Respect `prefers-reduced-motion` (web) and the "Reduce motion" setting (iOS/Android): replace movement with fades or instant changes.
- No flashing more than 3 times per second; no automatic scrolling without a pause.
- Information must never depend solely on an animation.

## CSS example
```css
.toast { transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

## Rules
One animation per intention; durations and curves defined as tokens in the design system; checked with reduced motion enabled.
