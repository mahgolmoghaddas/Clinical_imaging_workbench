# Architecture

## High-level goal

Build a high-performance clinical imaging UI where the rendering engine is isolated from UI concerns.
This mirrors product-core engineering in visualization-heavy apps.

## Packages

### apps/web

- React + TypeScript UI shell
- Owns layout, panels, toolbar, and user workflows
- Mounts a `<canvas>` for the viewer
- Calls into viewer-core through a stable API
- Avoids placing rendering logic inside React render cycles

### packages/viewer-core

- Framework-agnostic engine (no React imports)
- Owns WebGL/Three.js renderer, scene graph, and render loop
- Owns interaction tools (future): pan/zoom/window-level/measure/annotate
- Owns performance-critical code paths (future): caching, decoding pipeline, memory controls

### packages/shared

- Shared types and small utilities
- Domain identifiers (StudyId, SeriesId, etc.)

## Data flow (today, Milestone 1)

web (React) → createViewer(canvas) → viewer-core sets up WebGL renderer → render loop draws into canvas

## API contract (Milestone 1)

viewer-core exports:

- `createViewer(canvas: HTMLCanvasElement): { resize(): void; dispose(): void }`

web responsibilities:

- Pass a real canvas element
- Ensure the canvas has non-zero layout size
- Call `resize()` on window resize
- Call `dispose()` on unmount

## Key decisions

- Keep viewer-core independent from React to prevent re-render performance problems.
- Use a small imperative API (create/resize/dispose) that is easy to test and reason about.
