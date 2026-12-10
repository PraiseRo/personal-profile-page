# personal-profile-page — working notes

Static portfolio. No build step, no dependencies, no package.json.

## Run
- `node server.js` → http://localhost:4321. It is usually already running; do not
  restart it unless the prompt asks.
- Edit `index.html`, `styles.css`, `script.js` and reload. Nothing to compile.

## Verify — only when the prompt asks for it
- Syntax: `node --check script.js`.
- Live behaviour: one small headless-Chrome CDP script under `$TEMP`, run once.
  Never a second pass to re-confirm a number the first pass already produced.
- Measure once, do the arithmetic, make the edit. Skip verification entirely when
  the edit's outcome is obvious.

## Map
- `script.js` — single IIFE, blocks in order: theme, clock + sky tint, copy,
  reveals, lightbox, repo snapshot, nav + progress, headline pointer effect,
  pointer layer/plate, entry ids + landing, split-flap board, live cursors, print.
- `styles.css` — tokens at top, layout next, then media queries: 1000px (rail
  collapses to a sticky top bar), 700px (small screens), reduced-motion, print.
- `index.html` — rail, then `#work`, `#notes`, `#about`, `#deleted`, `#contact`,
  then the lightbox dialog.
- `data/repos.json` — optional; refreshes the volatile fields of the work entries.

## Rules for this repo
- Never `cd`. Commands already run in this folder; a `cd` can only be wrong.
- Only use paths that appear in the prompt, in tool output, or in an `ls` result.
- Leave `assets/` alone unless asked. Previews are 1200×630 WebP.
- Keep the page usable with JavaScript blocked: `<details>` must open, links and
  the copy button must work on their own.
- Every animation needs a `prefers-reduced-motion` path.
- Do not paste credentials, tokens or broker logins into any file here.
