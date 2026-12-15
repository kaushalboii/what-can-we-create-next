# What Can We Build Next?

> **An interactive WebGL open-source idea studio built to share on LinkedIn, X, and developer communities — replacing boring survey forms with a kinetic, conversational blueprint builder.**

**Live Studio:** [https://kaushalboii.github.io/what-can-we-create-next/](https://kaushalboii.github.io/what-can-we-create-next/)

---

## Why This Exists

Traditional feedback and requirement surveys (Google Forms, Typeform clones) have low completion rates when shared on LinkedIn or developer socials. **What Can We Build Next?** turns requirement gathering into an editorial, tactile 3D web experience:

- **Conversational Intake Studio** — Visitors click expressive prompt chips or type naturally across 6 quick stages (`Category` -> `Problem` -> `Capabilities/Vibe` -> `Must-Have Requirements` -> `Scope & License` -> `Attribution`).
- **Real-Time Blueprint Generator** — Assembles an architectural specification live in the sidebar (and in fullscreen `#studio` mode), complete with suggested stack and open-source license.
- **5-Chapter Living Botanical Story (`Three.js` GLSL Shader) + Drop-In `.glb` Support** — Powered by custom FBM noise-dissolve shaders in `assets/js/webgl-scene.js` paired with bespoke watermark-free artworks (`assets/art/`) and 3D floating spores:
  1. **01 Mind (Hero):** Stone profile bust with bare dormant branches that blossoms organically into emerald moss, leafy tree, and golden wildflowers.
  2. **02 Passing the Seed (Narrative Bridge):** Two mossy hands passing glowing golden seeds, blooming with pink-and-white daisies.
  3. **03 Planting the Blueprint (Studio):** Weathered stone hand pressing into grass with lavender-violet wildflowers as requirements take root.
  4. **04 Growing by Hand (Marquee):** Arched mossy hand blooming with coral-red and white wildflowers.
  5. **05 The Open-Source Backbone (Dark Footer):** Porcelain vertebral spine overgrown with grass and golden-white blossoms.
  - Also includes built-in `GLTFLoader` + `DRACOLoader` support via `CONFIG.customGlbUrl` in `assets/js/config.js`.
- **Kinetic Editorial UI** — Warm bone (`#dbd6d0`), obsidian ink (`#1e1f1f`), and coral-vermilion (`#dc5648`) palette, `Build Zero` -> `Build Next` intro curtain, masked `clip-y` typography reveals, infinite seed marquee rows with bevel `.thumb` capsules, rounded-top dark footer (`6.25vw`), magnetic bevel cursor, and circular scroll-progress indicator.
- **Zero-Backend Native Submission** — Works out-of-the-box on **GitHub Pages** with pre-filled GitHub Issue creation, `.md` / `.json` blueprint downloads, clipboard Markdown copy, LinkedIn sharing, and optional HTTPS webhook support.

---

## Adding Your Own `.glb` 3D Model (Optional)

By default, the site renders a procedural refractive Three.js crystal sculpture (`webgl-scene.js`). To use your own `.glb` model:
1. Export a Draco-compressed `.glb` (recommended `< 2 MB`, centered at origin) from Blender, Spline, or Meshy into `assets/models/hero.glb`.
2. Set `customGlbUrl: './assets/models/hero.glb'` in `assets/js/config.js`.
3. Push to `main` — GitHub Pages automatically serves it with `GLTFLoader` + `DRACOLoader`.

---

## Project Structure

```text
what-can-we-create-next/
├── index.html                          # Semantic SPA shell, CSP, Open Graph / LinkedIn meta
├── assets/
│   ├── css/main.css                    # Editorial design system, glassmorphism, animations
│   ├── js/
│   │   ├── app.js                      # Hash router, intro curtain, reveals, magnetic cursor
│   │   ├── config.js                   # Public repo, customGlbUrl, webhook, & input limits
│   │   ├── webgl-scene.js              # Three.js refractive sculpture + GLTFLoader/Draco
│   │   ├── survey-engine.js            # 6-step conversational studio & blueprint exporter
│   │   └── blueprints.js               # Seed archetypes + live GitHub Issues community loader
│   └── svg/
│       ├── favicon.svg                 # Brand vector icon
│       └── og-preview.svg              # Social preview banner
├── .github/
│   ├── ISSUE_TEMPLATE/idea-submission.yml
│   └── workflows/deploy-pages.yml      # Automated GitHub Pages deployment (SHA-256 compatible)
├── .well-known/security.txt            # RFC 9116 security contact file
├── COPYRIGHT.md                        # Copyright & third-party license attributions
├── CONTRIBUTING.md                     # How to pitch ideas or contribute code
├── CODE_OF_CONDUCT.md                  # Community guidelines
├── LICENSE                             # MIT License
├── SECURITY.md                         # Security architecture & vulnerability disclosure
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
