# Project: personal-profile-page

## Facts
- Stack: plain HTML/CSS/JS (no framework, no build step; Node static server for local preview)
- Entry file: index.html
- Run/preview: node server.js → http://localhost:4321 (or npm start, which runs node server.js)
- Design tokens (colors, fonts, type scale, spacing): styles.css, the :root block at the top
- Theme switching (light/dark): prefers-color-scheme media query, plus [data-theme="dark"|"light"] on <html> set by the .theme button in script.js and saved in localStorage under "theme"
- Key files: index.html, styles.css, script.js, server.js, assets/fonts/ (Geist + Geist Mono woff2), assets/previews/ (four 1200×630 WebP), data/repos.json, scripts/fetch-repos.js, shots/

## Conventions
- Reuse existing design tokens. Never hardcode new colors, fonts, or sizes.
- Mobile-first. Verify at 390px and 1280px widths.
- Semantic HTML, touch targets at least 44px, AA contrast.
- No new libraries or build steps without asking.
- Images: always set width and height. Never lazy-load images inside closed <details> or hidden panels (their fetch is deferred until visible). Size files to their display size and use srcset when the source is much larger.
- Scope: change only the layout, styling, logic, or asset files the task needs.

## Protected
- Never edit or overwrite PLAN.md or any existing docs unless asked.

## Done means
- Works at both widths, no console errors, no unrelated files changed, summary reported.
