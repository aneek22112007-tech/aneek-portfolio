# Aneek Das — AI Engineer Portfolio

Zero-build static portfolio deployed on GitHub Pages at [https://aneek22112007-tech.github.io/aneek-portfolio/](https://aneek22112007-tech.github.io/aneek-portfolio/).

## Structure

- `index.html` — Semantic HTML5 document, SEO/Open Graph/Twitter/JSON-LD metadata, and inline Lucide SVG icons
- `assets/css/style.css` — Dark AI-lab theme (`#02030a`), Lenis CSS rules, scroll-progress bar, glassmorphism with solid fallbacks, and responsive layout
- `assets/js/main.js` — Lightweight AI agent-network canvas background, Lenis (`1.1.14`) + GSAP (`3.12.5`) ScrollTrigger orchestration, `gsap.matchMedia()` desktop horizontal showcase + mobile vertical stack, magnetic CTAs, spotlight hover borders, and clipboard toast
- `aneek-das-resume.pdf`, `og.png`, `favicon.svg` — Static assets served directly

## Local Preview

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`.
