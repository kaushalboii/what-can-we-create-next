# What Can We Build Next?

> **An interactive WebGL open-source idea studio built to share on LinkedIn, X, and developer communities — replacing boring survey forms with a kinetic, conversational blueprint builder.**

**Live Studio:** [https://kaushalboii.github.io/what-can-we-create-next/](https://kaushalboii.github.io/what-can-we-create-next/)

---

## Why This Exists

Traditional feedback and requirement surveys (Google Forms, Typeform clones) have low completion rates when shared on LinkedIn or developer socials. **What Can We Build Next?** turns requirement gathering into an editorial, tactile 3D web experience:

- **Conversational Intake Studio** — Visitors click expressive prompt chips or type naturally across 6 quick stages (Category -> Problem -> Capabilities/Vibe -> Must-Have Requirements -> Scope & License -> Attribution).
- **Real-Time Blueprint Generator** — Assembles an architectural specification live in the sidebar (and in fullscreen `STUDIO` mode), complete with suggested stack and license.
- **Interactive 3D WebGL Backdrop** — Procedural Three.js faceted crystal geometry & particle field reacting smoothly to pointer parallax, scroll depth, dark/light theme shifts, and survey progress (with an automatic 2D Canvas fallback).
- **Kinetic Editorial UI** — Warm bone (`#dbd6d0`), obsidian ink (`#1e1f1f`), and coral-vermilion (`#dc5648`) palette, masked line-reveal typography, infinite seed marquee rows, magnetic custom cursor, and circular scroll-progress indicator.
- **Zero-Backend Native Submission** — Works out-of-the-box on **GitHub Pages** with pre-filled GitHub Issue creation, `.md` / `.json` blueprint downloads, clipboard Markdown copy, LinkedIn sharing, and optional HTTPS webhook support.

---

## Project Structure

```text
what-can-we-create-next/
├── index.html                          # Semantic SPA shell, CSP, Open Graph / LinkedIn meta
├── assets/
│   ├── css/main.css                    # Editorial design system, glassmorphism, animations
│   ├── js/
│   │   ├── app.js                      # Hash router, reveals, magnetic cursor, theme transitions
│   │   ├── config.js                   # Public repo, optional webhook, & input limits
│   │   ├── webgl-scene.js              # Three.js procedural 3D scene + 2D Canvas fallback
│   │   ├── survey-engine.js            # 6-step conversational studio & blueprint exporter
│   │   └── blueprints.js               # Seed archetypes + live GitHub Issues community loader
│   └── svg/
│       ├── favicon.svg                 # Brand vector icon
│       └── og-preview.svg              # Social preview banner
├── .github/
│   ├── ISSUE_TEMPLATE/idea-submission.yml
│   └── workflows/deploy-pages.yml      # Automated GitHub Pages deployment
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

No build step or package installation is required—everything runs as standard ES Modules:

```bash
git clone https://github.com/kaushalboii/what-can-we-create-next.git
cd what-can-we-create-next
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## Configuration & Collecting Responses

1. **Default (Zero-Backend GitHub Issues):**
   - Configured in `assets/js/config.js` to point at `kaushalboii/what-can-we-create-next`.
   - When visitors finish the conversation, clicking **Submit via GitHub Issue** opens a structured, pre-filled GitHub Issue.
   - Any open issues in the repository automatically appear in the **Blueprints** view and **Home Marquee** via the public read-only GitHub API.
2. **Optional Direct Webhook (Formspree / Web3Forms):**
   - Set `optionalWebhookUrl` in `assets/js/config.js` to your public `https://` form endpoint (never put private API keys or secrets in client-side code).

---

## Security & Privacy

- **Strict Content Security Policy (CSP)** in `index.html` (no `unsafe-inline` scripts, `object-src 'none'`).
- **XSS Prevention:** All dynamic text and GitHub API responses are rendered strictly via `textContent`, never `innerHTML`.
- **Zero Tracking:** No analytics cookies or trackers; drafts stay in browser `localStorage` until the user exports or submits.
- See [`SECURITY.md`](./SECURITY.md) for the full policy and vulnerability reporting instructions.

---

## Copyright & License

- **License:** [MIT License](./LICENSE)
- **Copyright & Attributions:** See [`COPYRIGHT.md`](./COPYRIGHT.md) — Copyright &copy; 2026 Kaushal (`kaushalboii`) and contributors.
