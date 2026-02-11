# Performance Notes

## Milestone 1 baseline

Rendering: continuous RAF loop, full-canvas render.

Current metrics to add later (Milestone 7):

- FPS (smoothed)
- frame time (ms)
- GPU/CPU time (where possible)
- texture count / cache size
- memory footprint trend

## Performance principles (to guide future work)

- Keep React out of the render loop; React updates should not trigger GPU redraw logic directly.
- Use requestAnimationFrame for rendering; avoid setInterval timers.
- Avoid allocations in hot paths (per-frame allocations cause GC spikes).
- Manage WebGL resources explicitly (dispose geometries/materials/textures).
- Move heavy decoding/preprocessing to Web Workers when we start loading large datasets.
- Add caching with eviction (LRU) to prevent unbounded memory growth.

## Bundle size

Three.js increases bundle size. Later we will code-split:

- Lazy-load viewer-core (dynamic import)
- Keep initial UI fast and load the viewer when needed
