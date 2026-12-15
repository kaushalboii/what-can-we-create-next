# What Can We Build Next?

> **A pure-code, 44,000-point Three.js GLSL morphing open-source idea studio built to share on LinkedIn, GitHub, and developer communities — replacing boring survey forms with an interactive 3D requirement builder.**

**Live Studio:** [https://kaushalboii.github.io/what-can-we-create-next/](https://kaushalboii.github.io/what-can-we-create-next/)

---

## Pure-Code 44,000-Point Architecture (Zero GLBs / Zero Raster Images)

Every 3D visual and tactile effect in this repository is generated mathematically in code (`src/utils/pointSamplers.js` + `src/components/ParticleScene.js`):

- **Orbital 20-Slot Preloader (`src/components/Preloader.js`)** — 20 orbital dots over a procedural Canvas starfield handing off into the 44,000-point scene.
- **44,000-Point GLSL Morphing Engine (`src/components/ParticleScene.js`)** — Scroll-driven and HUD-selectable morphing across 5 stages with `uTurbulence` reactive to scroll velocity:
  1. **`01 Mind Tree`:** Parametric profile silhouette + bare recursive L-system fractal branches.
  2. **`02 Blossom Globe`:** Golden-angle Fibonacci Sphere + blooming emerald, gold, and coral canopy.
  3. **`03 DNA Helix`:** Double-helix DNA idea waveform reacting to scroll velocity & studio inputs.
  4. **`04 Backbone Tunnel`:** Curved vertebral open-source spine + receding 3D architectural rings.
  5. **`05 Contact Frame`:** Screen-space rectangular particle outline projecting live around the footer collaboration card (`#js-contact-frame-target`).
- **Tactile & Kinetic FX** — Word-split `.split` & character-blur `.blur-anim` intersection observers (`src/utils/observers.js`), Lenis-style smooth inertia scrolling (`src/utils/smoothScroll.js`), procedural film grain (`src/components/FilmGrain.js`), canvas cursor ribbon (`src/components/CustomCursor.js`), and particle-disintegration hover links (`src/components/ParticleDisintegrate.js`).
- **Conversational Requirement Studio (`src/components/SurveyStudio.js`)** — 6-step interactive intake replacing boring Google Forms, generating live Markdown/JSON specs, pre-filled GitHub Issues, and LinkedIn shares.

---

## Project Structure

```text
what-can-we-create-next/
├── index.html
├── src/
│   ├── main.js                              # App router, scroll sync & HUD wiring
│   ├── config.js                            # Public repo, contact & input bounds
│   ├── utils/
│   │   ├── pointSamplers.js                 # 44,000-point pure-math morph targets
│   │   ├── smoothScroll.js                  # Lerp smooth scroll + velocity emitter
│   │   └── observers.js                     # .split, .blur-anim & reveal observers
│   └── components/
│       ├── Preloader.js                     # 20-slot orbital spinner over starfield
│       ├── ParticleScene.js                 # 44K Three.js GLSL morphing shader
│       ├── CustomCursor.js                  # Canvas ribbon + magnetic bevel ring
│       ├── ParticleDisintegrate.js          # Canvas micro-particle hover burst
│       ├── FilmGrain.js                     # Procedural animated film-grain overlay
│       ├── SurveyStudio.js                  # 6-step conversational idea builder
│       └── BlueprintsMarquee.js             # Seed marquee + GitHub Issues loader
├── assets/
│   ├── css/main.css
│   └── svg/
├── .github/workflows/deploy-pages.yml       # SHA-256 compatible GitHub Pages CI
├── .well-known/security.txt
├── COPYRIGHT.md
├── LICENSE                                  # MIT License
├── SECURITY.md
└── README.md
```

---

## Local Development

```bash
git clone https://github.com/kaushalboii/what-can-we-create-next.git
cd what-can-we-create-next
python -m http.server 8080
```

---

## Security, Copyright & License

- **Security:** Strict Content Security Policy (`index.html`), `textContent`-only DOM rendering (no `innerHTML` on user/API data), zero client-side secrets, [`SECURITY.md`](./SECURITY.md), and [`.well-known/security.txt`](./.well-known/security.txt).
- **License:** [MIT License](./LICENSE).
- **Copyright:** [`COPYRIGHT.md`](./COPYRIGHT.md) — Copyright &copy; 2026 M Kaushal Maran (`kaushalboii`) and contributors.
