# Milestones

## Milestone 0 — Repo scaffold (done)

Goal: Monorepo + React app + shared libs compile and run.

Deliverables:

- apps/web (React + TS + Vite)
- packages/viewer-core (TS lib)
- packages/shared (TS lib)
- pnpm workspace configured
- Node pinned (nvm/.nvmrc)
- `pnpm -r build` succeeds
- `pnpm --filter web dev` runs

## Milestone 1 — Render loop + canvas viewer (current)

Goal: Web app renders a WebGL scene created by viewer-core.

Deliverables:

- viewer-core exports `createViewer(canvas)` returning `{ resize, dispose }`
- web mounts a `<canvas>` and calls `createViewer`
- canvas is visible and has non-zero size
- viewer handles window resize
- minimal render loop draws a visible result (solid background / quad)

Exit criteria:

- `pnpm --filter web dev` → browser shows visible render in the canvas
- No TypeScript errors
- No runtime errors in browser console
