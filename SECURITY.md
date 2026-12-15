# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `main` (GitHub Pages live build) | Yes |

---

## Security Architecture & Guarantees

**What Can We Build Next?** is designed as a static, zero-backend client application deployed on GitHub Pages. Security is enforced across the following layers:

1. **Strict Content Security Policy (CSP)**
   - Enforced in [`index.html`](./index.html) via `<meta http-equiv="Content-Security-Policy">`:
     - `default-src 'self'`
     - `script-src 'self' https://cdn.jsdelivr.net` (zero `'unsafe-inline'` scripts)
     - `object-src 'none'`
     - `base-uri 'self'`
2. **XSS-Safe DOM Rendering**
   - User-entered ideas, blueprint fields, and public GitHub Issues API responses are rendered strictly with `textContent` and explicit DOM element builders—never `innerHTML` or `eval`.
   - External URLs fetched from the GitHub API are validated to enforce `https://` protocols before creating links.
3. **Zero Client-Side Secrets**
   - No API tokens, OAuth client secrets, or private keys exist anywhere in the codebase.
   - `.gitignore` explicitly blocks `*.har` captures and `.env*` files from ever being committed.
4. **Abuse & Spam Controls**
   - Input fields enforce strict maximum lengths (`CONFIG.limits`).
   - Optional webhook submissions enforce an `https://` check, a hidden honeypot field, and a client-side submission cooldown (`submitCooldownMs`).
5. **Privacy-First Local State**
   - In-progress drafts are stored exclusively in the visitor's browser `localStorage` until the visitor explicitly publishes to GitHub Issues or exports a file. No analytics trackers or third-party advertising cookies are loaded.

---

## Reporting a Vulnerability

If you discover a security issue (such as an XSS vector, CSP bypass, dependency risk, or unsafe link handling):

1. **Do not** open a public issue with exploit details.
2. Report privately via **GitHub Security Advisories** in this repository (`Security -> Advisories -> Report a vulnerability`), or contact the maintainer listed in [`.well-known/security.txt`](./.well-known/security.txt).
3. Include clear reproduction steps, affected file paths, and impact. We aim to acknowledge reports within 48 hours.
