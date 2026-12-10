# Portfolio — a portfolio set like a drawing sheet

Paper, ink, one vermilion. A sticky rail on the left, a single scrolling sheet on
the right. Four case-study entries that open in place, notes, a short about, and
an email. No framework, no build step, no analytics.

Live: https://sb-5jcioc7s9l7n.vercel.app

Built and owned by **Praise R. Okereke**. Source is public for reading and
review; it is **not** open source — see [LICENSE](LICENSE).

```
┌────────────────┬───────────────────────────────────────────────┐
│ Praise Okereke │  I design software that                       │
│ design & FE    │  gets out of the way.                         │
│ Akwa Ibom      │  intro copy …                                 │
│                │  ── SELECTED WORK ───────────── Fig. 01 ────── │
│ 01 Work        │  01  Lumen Design System        +             │
│ 02 Notes       │  02  Orbit                      +             │
│ 03 About       │  03  Fieldnote                  +             │
│ 04 Contact     │  04  Chapter One                +             │
│                │  ── NOTES / A LITTLE MORE / SAY HELLO ──────── │
│ ● Two slots    │                                               │
│ Akwa Ibom      │                                               │
└────────────────┴───────────────────────────────────────────────┘
   sticky rail                the sheet
```

## Run it

```bash
python3 -m http.server 8000 --directory .   # → http://localhost:8000
```

Any static host works; there is nothing to compile.

### Open it on your phone (same Wi-Fi)

```bash
node server.js
# local  http://localhost:4321
# phone  http://<your-lan-ip>:4321
```

`server.js` binds `0.0.0.0`, so any device on the same network can open the
`phone` URL it prints (find your address with `ipconfig` on Windows). If the
phone times out, Windows Firewall is blocking the port — allow Node.js for the
Private profile, or run once in an Administrator shell:

```powershell
netsh advfirewall firewall add rule name="Portfolio 4321" dir=in action=allow protocol=TCP localport=4321
```

That URL only works on the local network. For public access, put the folder on
any static host (the live-cursor presence feature needs `server.js`, so it will
be off there).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All copy and structure |
| `styles.css` | Tokens, rail, sheet, plates, print styles |
| `script.js` | ~190 lines: theme, clock, copy, reveals, pointer layer |
| `assets/fonts/` | Geist and Geist Mono, both variable (100–900), subset to latin |
| `data/repos.json` | GitHub snapshot the page reads for project facts |
| `scripts/fetch-repos.js` | Refreshes that snapshot and the repo previews |
| `assets/previews/` | GitHub repo cards, downloaded, served first-party |
| `PLAN.md` | The research and plan this build came from |

## Make it yours

1. **Name / role / city** — masthead in the rail, `<title>`, `meta description`.
2. **Statement** — the `<h1>`: plain first line, `<em>` second line (renders in vermilion).
3. **Projects** — each is a `<details class="entry">`. The `<summary>` is the row
   (number, title, discipline, year, plus mark). Inside is a paragraph, two
   `<dt>/<dd>` facts, a link, and a hand-drawn plate.
   They share `name="work"`, so opening one closes the rest.
   Each is linkable at `#work-1` … `#work-4`.
4. **Plates** — an `<img>` of the repo card in each entry, cloned into the floating
   preview. Anything works here: a screenshot, a hand-drawn `<svg>`, a photo.

## Where the projects come from

`scripts/fetch-repos.js` reads the public GitHub API for `PraiseRo`, keeps the
repos listed in `CURATION` (in that order), and writes `data/repos.json` plus
`assets/previews/<repo>.png` from GitHub's Open Graph cards. If you have already
put a hand-made `assets/previews/<repo>.webp` in place, the script keeps it and
records that `.webp` path in the snapshot instead of claiming a `.png` that does
not exist. No token, because every listed repo is public.

```bash
node scripts/fetch-repos.js   # re-run after pushing something new
```

The written HTML is the source of truth for the prose; the snapshot only refreshes
the volatile fields — language and last-updated date. If the file is missing or
the fetch fails, the authored copy stays exactly as it is, with no empty rows.

Edits worth knowing about:

- To show a different repo, add it to `CURATION` and re-run the script.
- If you set a `homepage` on a repo, it appears in the snapshot ready to link.
- The page never calls GitHub at runtime, so visitors never hit the rate limit
  and the page keeps its zero third-party requests.
5. **Notes / elsewhere** — plain lists; swap the `href="#"` links.
6. **Email** — `mailto:` plus the Copy button (`data-copy` on the button).
7. **Colours** — `--paper`, `--ink`, `--muted`, `--rule`, `--accent` at the top of
   `styles.css`; the dark palette is the block underneath.
8. **Type** — the two `@font-face` files and the `--serif / --sans / --mono` tokens.

## Interaction notes

- **Theme** — follows the OS until you press the button; the choice is stored.
- **Pointer layer** (desktop only, `hover: hover` and ≥1000px): confined to the
  **Selected work** section. The plate appears over a work row; the blueprint grid
  appears anywhere inside that section. Move out to the headline, notes or about —
  or scroll — and both disappear immediately. Both are single composited layers
  moved with `translate3d` in one rAF loop that stops as soon as it settles.
  Fully disabled on touch and for reduced motion.
- **`?hover=1`** forces the pointer layer on. For QA on machines that report no
  hover input (headless Chrome, some VMs) — harmless otherwise.
- **Reveals** — IntersectionObserver, transform/opacity only; content already
  scrolled past is revealed rather than left invisible.
- **Print** — Ctrl/Cmd-P produces a one-column CV: rail, plates and toys removed,
  all entries opened before printing.
- **No JS** — everything reads, entries open natively, nothing is hidden
  (the reveal styles only apply once `html.js` is set).

## Akwa Ibom sky

The paper is tinted by the real sky over Akwa Ibom: eight stops from midnight blue to
dawn rose to noon-neutral to sunset amber, interpolated every minute and mixed 4–9%
into `--paper` (a little stronger in dark mode). The dot beside the clock in the rail
is the current sky colour. No images, no animation — one computed colour every 60s.

The stops are read against `Africa/Lagos` wall-clock time (WAT, UTC+1, no DST), and
the clock in the rail uses the same zone. Because Akwa Ibom sits near 5°N the light
is close to 12 hours year-round, so the fixed stop table stays accurate without any
seasonal maths.

## Performance (measured in Chrome 158, this repo's build)

| Check | Result |
| --- | --- |
| Scroll cadence, 390 px / 1440 px | 60.2 / 60.2 fps, p95 16.7 ms, worst frame 16.8 ms |
| Same at **4× CPU throttle** | 60.2 / 60.2 fps, **0** frames > 33 ms |
| Long tasks after load | none |
| CLS | 0.000 mobile / 0.000 desktop |
| DOM nodes | ~190 |
| Payload (gzip) | 4.1 KB HTML + 6.0 KB CSS + 6.2 KB JS + 61.6 KB fonts, no third-party requests |

The two font files are the full Geist variable fonts reduced with `pyftsubset` to
latin, latin-1, punctuation and arrows (`U+0000-00FF`, `U+2000-206F`, `U+2190-21FF`
et al.), keeping the `wght` axis. That takes them from 113 KB to 61 KB. If you add
a glyph outside that range, re-subset rather than shipping the full file.

Budget for future edits: keep JS under ~12 KB gzipped, animate only `transform`
and `opacity`, and avoid large-area `blur()` / `backdrop-filter` (measured at 34 fps
on a reference site during the research).

Two notes from measuring this build:

- The paper grain lives in the **page background**, not in a fixed overlay. As a
  fixed full-viewport layer it caused an intermittent 33–50 ms frame on scroll
  start; as a background image the same four passes hit 17 ms with no long frames.
- The sheet is capped at **84 rem** (1344 px). At a 1440 px window the content
  column is 919 px wide and the prose runs ~60 characters per line.

## Accessibility

- Skip link, landmarks, visible 2 px focus rings, logical tab order.
- Native `<details>` rows: `Tab` + `Enter`, no JavaScript required.
- Contrast (computed): light 16.2:1 ink, 5.7:1 muted, 4.8:1 accent;
  dark 15.1:1 / 5.8:1 / 5.5:1.
- Touch targets ≥ 26 px; `prefers-reduced-motion` removes every effect and reveal.
- Mobile rail is 124 px tall (15% of a 390×844 screen) and stays sticky.

## Not verified here

This sandbox has no GPU and no real phones. The numbers above are from headless
Chrome with CPU throttling, which is a close proxy — but a scroll on an actual
iPhone/Android is the only honest final check.