# Aneek Das — portfolio

Personal site for Aneek Das, AI engineer in Bengaluru. The page is one scroll through three original scenes. The writing stays in the document, beside the picture.

Live: https://aneek22112007-tech.github.io/aneek-portfolio/

## Scenes

1. **Fail closed.** A machined iris. It starts open and shuts. MCP Guard, Fire Drill, and Nummuss are read against that gate.
2. **The cut.** A section of ground. One signal splits into veins. Cascade Sentinel and ThirstCast sit here.
3. **The join.** Fibers on a bench fork and meet at one point. HPX, WasmEdge, and the GRPO environments sit here.

Scroll moves the camera along a rail. There is no walking and no click-to-drag camera.

The models are procedural: iris blades, a displaced section, and merged fiber tubes. Nothing is a stock scene. There is no texture download, so Draco and KTX2 are not used. A compressed mesh would cost more to fetch and decode than the geometry the shader builds.

## Stack

Vite, React, React Three Fiber, Drei (`PerformanceMonitor`), Three.js, GSAP ScrollTrigger. Type is Fraunces and Figtree, self-hosted.

ScrollTrigger only reports which section is in view. The camera eases inside the render loop. Native scroll stays intact.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173/aneek-portfolio/`.

```bash
npm run build
npm run preview
```

The Vite `base` is `/aneek-portfolio/`, which is the GitHub Pages project path.

## Recruiter mode, phones, motion

The header button **Recruiter mode** removes the canvas and sets the same sections as a document. The choice is stored in `localStorage`.

Phones start on a lighter scene: pixel ratio 1, a coarser section mesh, and the object centered above the text. If the frame rate falls, Drei’s `PerformanceMonitor` drops the pixel ratio and the second noise octave.

`prefers-reduced-motion: reduce` skips the closing of the iris, the breathing motion, and the camera ease.

The canvas is `aria-hidden`. Every fact on the page is HTML. Keyboard users get a skip link, visible focus, and the section nav. The mobile menu closes on Escape.

## Resume and sharing

`public/resume.html` is the one-page resume, compiled only from the public bio. `public/aneek-das-resume.pdf` is that file printed. The Open Graph image is `public/og.png`.

## Deploy

GitHub Actions (`.github/workflows/pages.yml`) builds `dist` and deploys to GitHub Pages on every push to `main`. Pages must use the GitHub Actions source, not the branch root.

`render.yaml` is a static-site blueprint that runs the same build, for anyone who also publishes on Render. The canonical URL is GitHub Pages.

## License

MIT © [Aneek Das](https://github.com/aneek22112007-tech)
