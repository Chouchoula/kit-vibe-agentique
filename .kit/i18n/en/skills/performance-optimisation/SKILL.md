---
name: performance-optimisation
description: Measure then improve performance (Core Web Vitals, bundle size, rendering, database queries, N+1, caching, API latency, mobile) with before-and-after measurements. Use when slowness is observed or before a load increase.
---

# Performance and optimisation

## Golden rule
Measure first, optimise next, measure again. An optimisation without measurement is a guess.

## Approach
1. **Precise symptom**: which page, which route, which device, which data, at what volume?
2. **Reproducible baseline measurement** (tool, conditions, figures).
3. **Profiling** to find the real bottleneck.
4. **One optimisation at a time**, the most profitable first.
5. **Measurement afterwards**, and a functional non-regression test.

## Web front end
| Indicator | Good threshold | Levers |
|---|---|---|
| LCP | ≤ 2.5 s | optimised and preloaded main image, server rendering, CDN |
| INP | ≤ 200 ms | less JavaScript on the main thread, splitting long tasks |
| CLS | ≤ 0.1 | reserved dimensions for images and inserts, controlled fonts |

Tools: Lighthouse, WebPageTest, the Performance tab, bundle analysers (`vite-bundle-visualizer`, `@next/bundle-analyzer`). Levers: lazy-loaded routes, modern (AVIF/WebP) and correctly sized images, removing heavy dependencies, targeted memoisation, virtualised long lists.

## Mobile
Cold start, app size, virtualised lists (a well-configured `FlatList`), cached images, work off the main thread, slow network and offline tested on a real entry-level device.

## Backend and database
- `EXPLAIN ANALYZE` on slow queries; indexes matching the real filters and sorts.
- Remove N+1 (joins, `include`, batched loading).
- Pagination, selecting only the useful columns.
- Caching (HTTP, Redis) with an explicit invalidation strategy.
- Heavy work in the background (message queue).
- Correctly sized connection pool, timeouts everywhere.

## Report
Measurement before, change, measurement after (same conditions), trade-offs introduced (complexity, cache to invalidate), what remains to watch.
