# Plan — fix invented paths, the server crash, and plan-mode false blocks

Added 2026-12-10. All four findings were reproduced, not inferred.

## 1. Plan mode blocks its own read-only commands
File: `~/.free-pi/agent/extensions/plan-mode/utils.ts`
- `SEGMENT_SPLIT` splits on `|`, `;`, `&&` even inside quotes, so
  `grep -oE '(href|src)="[^"]+"'` is chopped at the inner `|` and rejected.
- `DESTRUCTIVE_PATTERNS` matches any `>` outside `<<`, so `-w "x -> y"` reads
  as a redirect and is rejected.
- `SAFE_PATTERNS` has no `powershell`, `pwsh`, `netstat`, `ipconfig`,
  `netsh ... show`, or `node --check`.
Fix: quote-aware splitting; ignore `>`, `|`, `;` inside single/double quotes;
add the missing read-only commands.

## 2. Server crashes on a malformed URL
File: `server.js` — `file()` calls `decodeURIComponent(req.url)` unguarded.
`GET /%ZZ` throws `URIError` and the process exits. Reproduced: port 4321 dead
afterwards. Fix: try/catch → 400. Also make the traversal guard
(`abs.startsWith(ROOT)`) check `ROOT + path.sep`.

## 3. Invented `.png` preview paths
`assets/previews/` holds `hearth.webp`, `jamlock.webp`, `nac.webp`, `re-cord.webp`.
- `data/repos.json` → `assets/previews/jamlock.png` (does not exist)
- `scripts/fetch-repos.js` → writes `.png`, page reads `.webp`
- `README.md:87` → documents `.png`
- `server.js` `TYPES` has no `.webp` → served as `application/octet-stream`
Fix: make the script derive the extension from the file it writes, point the
snapshot/README at `.webp`, add the MIME type.

## 4. Stale state files and a dead URL
- `.open-agents-dev-server-state.json` says port `3000`; the server runs `4321`.
- `.open-agents-dev-server-3000.pid` contains `49`, which is not a PID.
- `PLAN.md` cites `https://sb-5jcioc7s9l7n.vercel.app`, which returns 404.
  (Fixed below: the URL is gone, so the plan now says local-only.)
- `server.js` header documents `npm start`, but there is no `package.json`.

---

# Old plan — rebuilding the portfolio from the top-8 research

Status: **implemented.** Decisions taken: sticky left rail, four drawn plates,
short entries (no separate case-sheet pages).
Build: `index.html` / `styles.css` / `script.js`, served at
`http://localhost:4321` (local only — the former vercel URL now returns 404)
Measured after build: 60.4 fps at 390 px and 60.5 fps at 1440 px, also under
4× CPU throttle; CLS 0.000–0.018; no long tasks.

---

## 1. What I measured

All eight were opened in real Chrome (1440×900 and 390×844), with the DOM,
computed styles, resource timings and scroll frame cadence recorded.
Numbers below are from this machine, headless (software rendering), so treat
them as **relative**, not absolute.

| Site | Nodes | Weight | Scroll FPS | Structure | Motion source |
| --- | --- | --- | --- | --- | --- |
| Bruno Simon | 507 | 3.4 MB | 1 fps (WebGL, no GPU) | full-bleed canvas, no page scroll | three.js + rapier physics |
| Jhey Tompkins | 201 | 75 KB | 60.3 | short page, islands | canvas "pluckable grid", clip-path gems, sound toggle |
| Daniel Sun | 736 | 1.0 MB | **34.3** (p95 66 ms, 33 long frames) | long marketing scroll, 4 videos | 16 × backdrop-filter, 16 × mask-image, 31 × will-change |
| Olaolu | 92 | 596 KB | 60.6 | type-led single column | none — type + 27 transitions |
| Codewonders | 86 | 356 KB | **11.7** (p50 83 ms) | dark hero + sections | hydration + 3 custom cursor layers |
| Hom Sweet Hom | 885 | 5.1 MB | 60.8 | illustration-heavy (Squarespace) | CSS masks only |
| Adham Dannaway | 190 | 1.0 MB | 60.6 | case-study card grid | jQuery-era, plain hovers |
| Brittany Chiang | 440 | 1.3 MB | 60.6 | **sticky left rail + scrolling right** | hover spotlight, active-section nav |
| *My current build* | 190 | 129 KB | 60.6 | single editorial column | reveals + accordion |

### The five lessons that actually hold up

1. **Type does the heavy lifting.** Every site above wins on one enormous line
   and a deliberately quiet everything-else. Nobody got there with effects.
2. **One signature, not five.** A car; a plucked grid; a rail; lettering.
   Sites with many effects (Daniel Sun) are the ones dropping frames.
3. **Nobody ships an animation library.** No GSAP, no Lenis, no smooth-scroll
   lib on any of the eight. All native: IntersectionObserver, rAF, CSS
   transitions, `<canvas>`.
4. **Layout stability beats cleverness.** The two 34fps / 11fps sites both use
   large-area `backdrop-filter`/`mask-image`/`will-change` combos. The 60fps
   sites animate transform/opacity on interaction only — zero idle loops.
5. **Personality is in the copy, not the chrome.** "Wait, how did you do that?"
   (Jhey), "Your friendly neighborhood frontend developer" (Codewonders),
   "Bread with too much butter." Voice is the cheapest differentiator there is.

### What I'm rejecting

- **WebGL hero** (Bruno). 3.4 MB and 1 fps without a GPU. Two of my three target
  devices would suffer for it.
- **Large-area blur / frosted panels** (Daniel Sun). Measured cost is real.
- **Custom cursor layers** (Codewonders). Dead on touch, hostile to keyboard users.
- **5 MB of imagery** (Hom Sweet Hom). Fine for an illustration studio, wrong here.
- **Dark-gradient sameness** (4 of the 8 are dark). My paper/ink identity is more
  distinctive than what I'd get by joining them.

---

## 2. The direction: "drafting sheet"

Keep the paper, ink and one vermilion — it's the thing none of the eight have.
Then add structure and craft where they're strongest.

```
┌───────────────┬────────────────────────────────────────────┐
│ ALEX RIVERA   │  I design software that                    │
│ design &      │  gets out of the way.                      │
│ front-end     │                                            │
│               │  intro copy …                              │
│ ● LIS 14:32   │                                            │
│               │  ── FIG.01  SELECTED WORK ────────────  2024│
│ index         │  01 Lumen Design System          +         │
│ · work        │  02 Orbit                        +         │
│ · notes       │  03 Fieldnote                    +         │
│ · contact     │  04 Chapter One                  +         │
│               │                                            │
│ ── progress   │  ── FIG.02  A LITTLE MORE ─────────────────│
│               │  Now / Before / Tools / Off-screen         │
│               │  ── FIG.03  SAY HELLO ─────────────────────│
└───────────────┴────────────────────────────────────────────┘
   sticky rail 900px+            scrolling column
   (collapses to a top bar + bottom nav on phones)
```

### Three signature interactions

**S1 — The plate.** Hovering a work row raises a large plate that follows the
pointer with damped easing (confined to the Selected work section — it clears the
moment the pointer leaves the area or the page scrolls) (rAF, `transform: translate3d` only, one element).
On touch and reduced-motion, the plate sits inline under the open row instead.
This is the "modern" feel of Brittany's spotlight, without her DOM cost.

**S2 — The drafting grid.** A hairline grid, 24px pitch, that is only visible
inside a soft radial mask around the cursor — like a light table over the work index. One element,
one `mask-image`, no blur filter, disabled below 900px and on reduced-motion.
Cost: a single masked layer; no per-frame layout.

**S3 — The reveal.** Rules and labels draw in (`scaleX` from left) as they enter.
Rows stagger 40 ms. Nothing loops, nothing animates while idle.

### Content upgrades

- **Case sheets:** each row expands with a headline outcome, two facts, and a
  plate. Same `<details>` model as now, plus a View Transition height morph where
  supported, so it reads as one continuous move.
- **Appendix:** two or three tiny toys (a dithered type specimen, a grid you can
  pluck) — the Jhey lesson, self-made, ≤ 3 KB of CSS/JS, and honest about being toys.
- **Print stylesheet:** the page is already a sheet of paper; making Print / PDF
  produce a real one-page CV is a cheap, rare touch.
- **Voice pass:** rewrite every line so it sounds like a person, not a template.

---

## 3. The 60fps contract

Hard budget, enforced before I call it done:

| Budget | Limit |
| --- | --- |
| HTML | ≤ 24 KB gz |
| CSS | ≤ 22 KB gz |
| JS | ≤ 12 KB gz, zero dependencies |
| Fonts | ≤ 110 KB, 3 families, latin subset (already 102 KB) |
| First-view images | ≤ 500 KB, AVIF/WebP + `<picture>` |
| DOM nodes | ≤ 350 |
| Running animations at rest | 0 |

**Rules**
- Animate `transform` and `opacity` only. Never `top/left/width/height/filter/backdrop-filter` on large areas.
- One pointer listener, batched reads → writes inside a single rAF; no layout reads in the write phase.
- `will-change` only while an element is actually animating; removed after.
- Effects gated on capability: `(hover: hover) and (pointer: fine)`, `(prefers-reduced-motion: no-preference)`, and viewport ≥ 900px.
- Images: explicit `width`/`height`, `aspect-ratio`, `loading="lazy"`, `decoding="async"`, `content-visibility: auto` on offscreen sections.
- `dvh`/`svh` for mobile viewport height, so the iOS URL bar doesn't cause a jump.
- No smooth-scroll hijacking. No scroll-jacking anywhere.

**How I'll prove it (same harness I used on the research):**
1. Scripted 2.2 s scroll at 320 / 390 / 768 / 1024 / 1440 / 2560, sampling
   `requestAnimationFrame` deltas. Pass = p95 ≤ 16.7 ms and **0** frames > 33 ms.
2. Same at **4× CPU throttle** (a proxy for a mid-range Android).
3. `PerformanceObserver` long tasks: zero > 50 ms after load.
4. CLS ≤ 0.02, LCP ≤ 2.0 s on Fast 3G throttle; report the real numbers.
5. Overflow sweep at 320/360/390/414/600/700/768/820/900/1024/1280/1440/1920/2560.
6. Keyboard-only pass, focus visibility, contrast audit of computed colours in both themes.
7. JS off and reduced-motion: all content readable, nothing invisible.

**Honest limit:** this sandbox renders without a GPU and has no real phones.
These numbers are a strong proxy, not a substitute — final confirmation needs one
scroll on your iPhone/Android via the preview link.

---

## 4. Build order

1. **Rail + type scale** — sticky two-column shell, tokens, mobile collapse. No JS.
2. **Signature S1 + S2**, behind capability gates, with tests at each width.
3. **Case content** — four entries, outcome-led copy, plates (images or drawn).
4. **Appendix + print stylesheet.**
5. **Craft pass** — focus states, contrast, reduced motion, JS-off, copy voice.
6. **Verification** — the full matrix above, results reported in the README.

Each phase leaves the site shippable; it never sits in a broken state.

---

## 5. Decisions I need from you

1. **Identity** — ✅ *resolved:* the real name is **Praise R. Okereke**, applied
   throughout (`<title>`, meta description, wordmark, favicon, colophon,
   `styles.css` header). Role, city and email are still the placeholders below.
2. **Work** — ✅ *resolved:* the four entries are now real public repos
   (`JamLock`, `SQUEEZR`, `Gitfolio`, `Project P`) sourced by
   `scripts/fetch-repos.js` into `data/repos.json`, with GitHub's repo cards
   downloaded to `assets/previews/` as the plates.
3. **Depth** — four short entries (fast to read, like now), or four proper case
   sheets with a page each?
4. **Rail** — go with the sticky left rail above, or keep the single centred
   column and add only the interactions? *(I recommend the rail: it's the one
   structural idea from the eight that fits this identity.)*