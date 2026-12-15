# What Can We Build Next?

> **A pure-code, precision-aligned Three.js 3D kinetic sculpture studio & living fieldbook built to share on LinkedIn, GitHub, and developer communities — zero fuzzy dot-clouds, zero GLBs, zero raster images, and zero fake AI chat.**

**Live Studio:** [https://kaushalboii.github.io/what-can-we-create-next/](https://kaushalboii.github.io/what-can-we-create-next/)

---

## Pure-Code Precision 3D Architecture

Every 3D sculpture in `src/components/SculptureScene.js` uses solid, bevelled, studio-lit Three.js geometries (`RoomEnvironment` IBL + `MeshPhysicalMaterial` + crisp `EdgesGeometry` lines):

1. **`01 Seed Gyro`:** Faceted alabaster & coral seed polyhedron inside 3 aligned gyroscopic rings.
2. **`02 Origami Blossom`:** 12 bevelled extruded leaf-fins arranged symmetrically, hinging open smoothly (`0%` → `100%`) as growth increases.
3. **`03 Wave Matrix`:** `22 × 14` aligned kinetic bar matrix installation undulating and propagating real-time ripples on every click and Fieldbook selection.
4. **`04 Arch Corridor`:** 9 aligned perspective architectural frames banking smoothly with pointer parallax.
5. **`05 Monoliths`:** Luminous corner pillars framing the dark collaboration footer.

---

## Local Development

```bash
git clone https://github.com/kaushalboii/what-can-we-create-next.git
cd what-can-we-create-next
python -m http.server 8080
```

---

## Security, Copyright & License

- **Security:** Strict Content Security Policy (`index.html`), `textContent`-only DOM rendering, zero client-side secrets, [`SECURITY.md`](./SECURITY.md), and [`.well-known/security.txt`](./.well-known/security.txt).
- **License:** [MIT License](./LICENSE).
- **Copyright:** [`COPYRIGHT.md`](./COPYRIGHT.md) — Copyright &copy; 2026 M Kaushal Maran (`kaushalboii`) and contributors.
