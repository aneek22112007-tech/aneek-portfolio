# Aneek Das — 3D AI Engineering Portfolio

Interactive 3D portfolio built with **Vite + React 19 + React Three Fiber + Drei + Three.js + GSAP ScrollTrigger + Lenis**, featuring custom GLSL shaders, a Meshopt-compressed original procedural `.glb` core (`public/models/gateway-core.glb`), live GitHub contribution telemetry, an accessible 3D Signal Corridor gallery, and an instant 2D Recruiter Mode.

Live site: [https://aneek22112007-tech.github.io/aneek-portfolio/](https://aneek22112007-tech.github.io/aneek-portfolio/)

## Architecture

- **Act I — Fail-Closed Gateway & Observatory (`GatewayCore.tsx`)**: Loads the original Meshopt-compressed `gateway-core.glb` (`58 KB`) housing alongside a 14-blade mechanical iris, dual gyroscopic gimbal rings, a translucent GLSL watershed sphere, streaming optical agent packets, and an isolated canary containment cube.
- **Act II — Parallel Task DAG (`ParallelDag.tsx`)**: Instanced fork-join execution lattice representing C++20 HPX concurrency and human-oversight canary nodes.
- **Live GitHub Telemetry (`GitHubTelemetry.tsx` / `useGitHubLive.ts`)**: Hydrates live contribution counts and a 52-week interactive heatmap from `github-contributions-api.jogruber.de` with a verified snapshot fallback (`src/data/githubSnapshot.ts`).
- **Act III — 3D Signal Corridor (`SignalCorridor.tsx`)**: Procedural architectural portal ribs, custom GLSL vertical light beams and horizon energy floor grid, and 8 clickable high-DPI `CanvasTexture` exhibit screens (`ekran1`–`ekran8`) linked to native `<dialog>` case-study modals (`ProjectModal.tsx`).
- **Instant 2D Recruiter Mode**: Top-bar toggle disables WebGL rendering and switches to a high-contrast Swiss dossier view containing all projects, HPX/WasmEdge PRs, public repositories, skills, education, achievements, and PDF resume download.

## Commands

```bash
npm install
npm run build-glb   # Regenerates Meshopt-compressed public/models/gateway-core.glb
npm run dev         # Local development server
npm run build       # TypeScript check + production Vite build (base: /aneek-portfolio/)
npm run preview     # Preview built dist/
```

## Deployment

Configured for GitHub Pages with `base: '/aneek-portfolio/'` in `vite.config.ts` and deployed via `.github/workflows/pages.yml`.
