# What Can We Build Next? — Interactive Studio (Base Recreation)

**Live GitHub Pages:** [https://kaushalboii.github.io/what-can-we-create-next/](https://kaushalboii.github.io/what-can-we-create-next/)

This repository currently contains a faithful interactive WebGL & editorial UI recreation of the `garden-eight.com` experience (animations, 3D WebGL scene, typography, smooth scroll progress ring, bevel cursor, pickup marquee, dark rounded-top footer, subpages, and Hachi conversational AI interface), built cleanly in zero-build static ES Modules so it can be customized into the open-source LinkedIn idea & requirement studio.

---

## Recreated Features & Interactions

- **Loading Curtain (`Garden Zero` -> `Garden Eight`)**: Masked vertical word-flip intro transitioning cleanly into the fixed editorial header.
- **Kinetic Typography (`clip-y`) & Smooth Progress Ring**: Masked `translate3d(0, 140%, 0) rotate(1deg)` text reveals, horizontal desktop navigation (`Cases`, `About`, `Archives`, `Contact`, `AI`) + mobile overlay menu, and bilingual **`EN` / `JA`** switching.
- **Pickup Cases Marquee**: Infinite scrolling display titles (`Takamitsu Motoyoshi`, `Phil Studio`, `Anai Wood`, etc.) with embedded bevel pill capsules (`.thumb`) and custom circular bevel arrow cursor (`[data-cursor-type="view"]`).
- **3D WebGL Scenes (`Three.js` + 2D Fallback)**:
  - Floating faceted sculptural totems & `nuts-half` particles.
  - **Studio Diorama (`homeFooterGroup`)** inside the dark rounded-top footer (`border-top-radius: 6.25vw`) with automatic light/dark theme inversion (`data-bg="white"` <-> `data-bg="black"`).
  - **Interactive Team Animal Totems** on `#about` (`Lizard`, `Rabbit`, `Raccoon`, `Cat`, `Fox`, `Goat`, `Koala`, `Hachi`).
- **Full Subpage Suite**: `#home`, `#cases`, `#cases/<slug>`, `#about`, `#archives`, `#contact` (with live Tokyo JST clock & 3-line mail copy morph), `#ai` (Hachi glassmorphic chat + quick-pick FAQ pills + interactive `{{TOKEN}}` chips), and `#faq`.

---

## Local Development

```bash
git clone https://github.com/kaushalboii/what-can-we-create-next.git
cd what-can-we-create-next
python -m http.server 8080
```

---

## Security, License & Copyright

- **Security:** Strict Content Security Policy (`index.html`), `textContent`-only DOM rendering (no `innerHTML` on user/API inputs), [`.well-known/security.txt`](./.well-known/security.txt), and [`SECURITY.md`](./SECURITY.md).
- **License:** [`LICENSE`](./LICENSE) (MIT License).
- **Copyright & Attributions:** [`COPYRIGHT.md`](./COPYRIGHT.md) — all 3D geometries, stylesheets, and application code are original implementations without redistributing third-party proprietary fonts, binaries, or client media.
