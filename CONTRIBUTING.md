# Contributing to What Can We Build Next?

Thank you for helping shape open-source websites, apps, and systems!

## Ways to Contribute

1. **Pitch an Idea Interactively**
   - Visit the live studio on GitHub Pages, complete the 6-step conversational flow, and click **Submit via GitHub Issue**.
2. **Upvote or Refine Existing Blueprints**
   - Browse [Open Issues](https://github.com/kaushalboii/what-can-we-create-next/issues) and add reactions, architecture suggestions, or UX notes.
3. **Improve the Studio Codebase**
   - Fork the repo, create a feature branch, test locally, and open a Pull Request.

## Development Guidelines

- Keep the app zero-build static ESM (`index.html` + `assets/`) so it deploys cleanly on GitHub Pages.
- Never introduce `innerHTML` for untrusted content; always use `textContent` and safe DOM builders.
- Respect `prefers-reduced-motion` and keyboard accessibility (`Tab`, `Enter`, `Escape`).
- Ensure any new external domain used in scripts/connects is documented in `SECURITY.md` and `COPYRIGHT.md`.
