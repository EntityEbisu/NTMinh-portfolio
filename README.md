# NTMinh Portfolio — Bit-Perfect CRT (GitHub Pages Package)

Static, zero-build-step portfolio ready for **GitHub Pages** (`https://entityebisu.github.io/NTMinh-portfolio/` or `<username>.github.io`).

## Contents
- `index.html` — Main entry point (required filename for GitHub Pages)
- `styles.css` — Dual-mode design system (Obsidian CRT dark mode & Warm E-Paper light mode)
- `app.js` — Interactive hover-raise pixel canvas, theme persistence, typed prompt, modals, and FormSubmit AJAX handler
- `.nojekyll` — Prevents GitHub Pages Jekyll from ignoring or transforming static assets

## GitHub Pages Compatibility Notes
1. **Entrypoint:** Renamed from `v2-hero-terminal.html` to `index.html` so GitHub Pages serves it automatically at the repository root.
2. **Relative Asset Paths:** All CSS, JS, and image references (`styles.css`, `app.js`, `profile_pictures/...`) are relative (no leading `/`), so they work seamlessly both on a root site (`username.github.io/`) and a project subpath (`username.github.io/NTMinh-portfolio/`).
3. **HTTPS CDNs:** Google Fonts and Font Awesome are loaded over `https://`, avoiding mixed-content blocks on GitHub Pages HTTPS.
4. **Local Assets to Copy:** Copy your existing `profile_pictures/` directory into this folder before pushing to GitHub so your portrait (`profile_pictures/profile.jpg`) and project diagrams (`android_translator/*`, `vlm_ocr/*`) load directly (CRT SVG/icon fallbacks render automatically for any omitted images).

## Quick Deploy to GitHub Pages
1. Copy `index.html`, `styles.css`, `app.js`, and `.nojekyll` into your GitHub Pages repository root (alongside `profile_pictures/`).
2. Push to your publishing branch (e.g., `main`).
3. In **Repository Settings → Pages**, set **Source** to `Deploy from a branch`, select `main` and `/ (root)`.
