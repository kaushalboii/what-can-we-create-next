# What Can We Build Next?

> **A pure-code, real-time 44,000-point Three.js GLSL natural phenomena studio & interactive fieldbook built to share on LinkedIn, GitHub, and developer communities — zero GLBs, zero images, and zero fake AI chat.**

**Live Studio:** [https://kaushalboii.github.io/what-can-we-create-next/](https://kaushalboii.github.io/what-can-we-create-next/)

---

## Pure-Code Real-Time Natural Architecture

Every visual and physics effect in this repository is computed in mathematical code (`src/utils/pointSamplers.js` + `src/components/ParticleScene.js`):

- **Orbital 20-Slot Preloader (`src/components/Preloader.js`)** — 20 orbital dots over a procedural Canvas starfield handing off into the 44,000-point scene.
- **44,000-Point Real-Time Natural GLSL Engine (`src/components/ParticleScene.js`)** — Scroll-driven morphing with real-time wind gusts (`uWind`) and concentric raindrop ripples (`uRipple`, triggered on clicks and fieldbook choices):
  1. **`01 Quiet Soil`:** Undulating earth terrain ridges around a dormant seed kernel.
  2. **`02 Living Tree`:** Organic root-to-canopy L-system tree swaying in real-time wind gusts with foliage & blossoms.
  3. **`03 Rain Pond`:** Calm water plane propagating concentric ripples whenever visitors click or shape requirements.
  4. **`04 Wind Seeds`:** Drifting dandelion / natural murmuration carried by curl-wind currents.
  5. **`05 Fireflies`:** Warm fireflies gathering around the collaboration hearth frame (`#js-contact-frame-target`).
- **Tactile & Kinetic FX** — Word-split `.split` & character-blur `.blur-anim` intersection observers, Lenis-style smooth scrolling, procedural film grain, canvas cursor ribbon, and particle-disintegration hover links.
- **Living Fieldbook Intake (`src/components/SurveyStudio.js`)** — A natural, human 6-step requirement builder (no AI bot persona) generating live Markdown/JSON specs, pre-filled GitHub Issues, and LinkedIn shares.

---

## Local Development

```bash
git clone https://github.com/kaushalboii/what-can-we-create-next.git
cd what-can-we-create-next
python -m http.server 8080
```

---

## Security, Copyright & License

- **Security:** Strict Content Security Policy (`index.html`), `textContent`-only DOM rendering (no `innerHTML` on user/API inputs), zero client-side secrets, [`SECURITY.md`](./SECURITY.md), and [`.well-known/security.txt`](./.well-known/security.txt).
- **License:** [MIT License](./LICENSE).
- **Copyright:** [`COPYRIGHT.md`](./COPYRIGHT.md) — Copyright &copy; 2026 M Kaushal Maran (`kaushalboii`) and contributors.
