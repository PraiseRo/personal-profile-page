/* Everything here is optional: with this file blocked the page still reads,
   the work entries still open (native <details>), and nothing is hidden. */
(function () {
    "use strict";

    var root = document.documentElement;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    // ---------------------------------------------------------------- landing
    // A reload starts at the top; only a history move (back/forward) keeps the
    // offset the browser remembers. Taking restoration out of the browser's
    // hands is what makes the position predictable, since it otherwise restores
    // a mid-page offset before the fonts settle and before an entry re-opens.
    var cameFromHistory = false;
    try {
        var navEntry = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
        cameFromHistory = !!navEntry && navEntry.type === "back_forward";
        if (!cameFromHistory && "scrollRestoration" in history) history.scrollRestoration = "manual";
    } catch (e) { }

    // ---------------------------------------------------------------- theme
    var themeBtn = document.querySelector(".theme");
    var themeLabel = document.querySelector(".theme-label");
    var stored = null;
    try { stored = localStorage.getItem("theme"); } catch (e) { }

    function systemDark() {
        return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    function isDark() {
        return root.dataset.theme ? root.dataset.theme === "dark" : systemDark();
    }
    function paintTheme() {
        var dark = isDark();
        if (themeBtn) {
            themeBtn.setAttribute("aria-pressed", String(dark));
            themeLabel.textContent = dark ? "Light" : "Dark";
            themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
        }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", dark ? "#14130f" : "#f4f1ea");
    }

    if (stored === "dark" || stored === "light") root.dataset.theme = stored;
    paintTheme();

    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            var next = isDark() ? "light" : "dark";
            root.dataset.theme = next;
            try { localStorage.setItem("theme", next); } catch (e) { }
            paintTheme();
        });
    }
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
        if (!root.dataset.theme) paintTheme();
    });

    // ---------------------------------------------------------------- year
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    // ---------------------------------------------------------------- clock
    (function () {
        var el = document.getElementById("clock");
        if (!el) return;
        var fmt;
        try {
            fmt = new Intl.DateTimeFormat("en-GB", {
                hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos"
            });
        } catch (e) { return; }

        function tick() {
            var now = new Date();
            el.textContent = fmt.format(now);
            el.dateTime = now.toISOString();
            el.hidden = false;
        }
        tick();
        setInterval(tick, 30000);

        // --- the sky over Akwa Ibom, mixed into the paper
        // Stops are [hour, rgb, percent]. Between each pair the colour and the
        // amount are interpolated, so the sheet drifts rather than jumps.
        var SKY = [
            [0, [47, 59, 92], 3.2],
            [5, [47, 59, 92], 3.2],
            [6.5, [214, 132, 104], 3.8],
            [9, [233, 198, 143], 2.4],
            [12, [244, 236, 214], 1.4],
            [16, [239, 217, 180], 2.2],
            [18.5, [208, 122, 88], 3.8],
            [20.5, [104, 86, 112], 3.0],
            [24, [47, 59, 92], 3.2]
        ];

        function hex(rgb) {
            return "#" + rgb.map(function (v) {
                return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2);
            }).join("");
        }

        function parse(c) {
            c = c.trim();
            if (c.charAt(0) === "#") {
                if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
                return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
            }
            var m = c.match(/\d+/g);
            return m ? m.slice(0, 3).map(Number) : [244, 241, 234];
        }

        function at(hour) {
            for (var i = 1; i < SKY.length; i++) {
                if (hour <= SKY[i][0]) {
                    var a = SKY[i - 1], b = SKY[i];
                    var t = (hour - a[0]) / (b[0] - a[0] || 1);
                    return {
                        rgb: a[1].map(function (v, k) { return v + (b[1][k] - v) * t; }),
                        amt: a[2] + (b[2] - a[2]) * t
                    };
                }
            }
            return { rgb: SKY[0][1], amt: SKY[0][2] };
        }

        var parts = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos"
        });

        function paintSky(hourOverride) {
            var h = hourOverride;
            if (h == null) {
                var now = new Date();
                var hr = 0, mi = 0;
                parts.formatToParts(now).forEach(function (p) {
                    if (p.type === "hour") hr = +p.value;
                    if (p.type === "minute") mi = +p.value;
                });
                h = (hr % 24) + mi / 60;
            }

            var sky = at(h);
            var paper = parse(getComputedStyle(document.documentElement).getPropertyValue("--paper"));
            var dark = (paper[0] * 0.299 + paper[1] * 0.587 + paper[2] * 0.114) < 90;
            var amt = (sky.amt * (dark ? 1.15 : 1)) / 100;

            var tint = paper.map(function (v, i) { return v + (sky.rgb[i] - v) * amt; });
            var root = document.documentElement.style;
            root.setProperty("--paper-bg", hex(tint));
            root.setProperty("--sky", "rgb(" + sky.rgb.map(Math.round).join(",") + ")");
        }

        paintSky();
        setInterval(paintSky, 60000);
        window.skyAt = paintSky;

        var themeBtn = document.querySelector(".theme");
        if (themeBtn) themeBtn.addEventListener("click", function () { setTimeout(paintSky, 0); });
        try {
            matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paintSky);
        } catch (e) { }
    })();

    // ---------------------------------------------------------------- copy
    document.querySelectorAll(".copy").forEach(function (btn) {
        var label = btn.querySelector(".copy-text");
        var original = label.textContent;
        var timer;

        btn.addEventListener("click", function () {
            var value = btn.dataset.copy;
            function done(text) {
                btn.classList.add("done");
                label.textContent = text;
                clearTimeout(timer);
                timer = setTimeout(function () {
                    btn.classList.remove("done");
                    label.textContent = original;
                }, 2000);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(value).then(function () { done("Copied"); },
                    function () { selectEmail(); done("Selected"); });
            } else {
                selectEmail(); done("Selected");
            }
        });

        function selectEmail() {
            var mail = document.querySelector(".contact-mail");
            if (!mail) return;
            var range = document.createRange();
            range.selectNodeContents(mail);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }
    });

    // ---------------------------------------------------------------- reveals
    // The block fades up once it is on screen and resets only after it has
    // left the viewport entirely (plus a 10% cushion), so a later pass plays
    // it again. The cushion is the point: testing raw isIntersecting lets a
    // block sitting on the viewport edge flip on and off every few pixels of
    // scroll, which reads as flicker rather than as a fade.
    var revealables = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window) {
        var rIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var box = entry.boundingClientRect;
                var vh = window.innerHeight || document.documentElement.clientHeight;
                var onScreen = entry.intersectionRatio > 0.05 && box.bottom > 0 && box.top < vh;
                if (onScreen) {
                    entry.target.classList.add("in");
                } else if (box.bottom < -vh * 0.1 || box.top > vh * 1.1) {
                    entry.target.classList.remove("in");
                }
            });
        }, { rootMargin: "0px 0px -6% 0px", threshold: [0, 0.05, 0.2, 0.5] });
        revealables.forEach(function (el) { rIO.observe(el); });
    } else {
        revealables.forEach(function (el) { el.classList.add("in"); });
    }

    // ---------------------------------------------------------------- lightbox
    // The inline plate is a button: clicking it opens the shot at full size in a
    // native <dialog>, which brings Esc, focus trapping and the backdrop with it.
    (function () {
        var box = document.getElementById("lightbox");
        if (!box || typeof box.showModal !== "function") return;
        var shot = box.querySelector("img");
        var opener = null;

        document.addEventListener("click", function (e) {
            var btn = e.target.closest && e.target.closest(".plate-zoom");
            if (!btn || !shot) return;
            var img = btn.querySelector("img");
            if (!img) return;
            opener = btn;
            shot.src = img.currentSrc || img.src;
            box.showModal();
        });

        box.addEventListener("click", function (e) {
            // a click whose target is the dialog itself landed on the backdrop
            if (e.target === box || e.target.closest(".lightbox-close")) box.close();
        });

        box.addEventListener("close", function () {
            shot.removeAttribute("src");
            if (opener) opener.focus();
        });
    })();

    // ---------------------------------------------------------------- preview warm-up
    // A plate lives inside a closed <details>, so nothing paints it until the
    // entry is opened. Fetching it early is not enough on a phone: decoding the
    // 1200×630 bitmap is the part that stalls the first paint, so decode it now.
    // No-ops where decode() is missing or the image is already decoded.
    Array.prototype.forEach.call(document.querySelectorAll(".e-plate img"), function (img) {
        if (typeof img.decode !== "function") return;
        function warm() {
            img.decode().catch(function () { });
        }
        if (img.complete) warm();
        else img.addEventListener("load", warm, { once: true });
    });

    // ---------------------------------------------------------------- github snapshot
    // The rows are authored statically, so the page reads fine with JS off and the
    // prose stays editable by hand. When data/repos.json exists, the volatile
    // fields are refreshed from it; a missing or broken file changes nothing.
    function monthYear(iso) {
        var d = new Date(iso + "T00:00:00Z");
        if (isNaN(d)) return iso;
        return d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
    }

    (function () {
        if (!window.fetch || !document.querySelector(".entry .e-link")) return;
        fetch("data/repos.json", { cache: "no-cache" })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (snap) {
                if (!snap || !snap.repos) return;
                snap.repos.forEach(function (repo) {
                    var link = document.querySelector('.e-link[href="' + repo.url + '"]');
                    if (!link) return;
                    var entry = link.closest(".entry");
                    if (!entry) return;
                    var title = entry.querySelector(".e-title");
                    if (title && repo.title) title.textContent = repo.title;
                    var dds = entry.querySelectorAll(".e-facts dd");
                    if (dds[0] && repo.language) dds[0].textContent = repo.language;
                    if (dds[1] && repo.updated) dds[1].textContent = monthYear(repo.updated);
                });
            })
            .catch(function () { /* keep the authored copy */ });
    })();

    // ---------------------------------------------------------------- nav + progress
    // Only sections the rail actually links to take part in the scroll-spy, so
    // an unlinked block (the "deleted" section) can never claim the highlight.
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".rail-nav a"));
    var sections = navLinks.map(function (a) {
        return document.querySelector(a.getAttribute("href"));
    }).filter(Boolean);
    var bar = document.querySelector(".progress i");
    var ticking = false;
    var tops = [];

    // offsetTop is stable until the layout moves (resize, the rail collapsing),
    // so it is read once and refreshed on resize rather than every frame.
    function measure() {
        tops = sections.map(function (section) { return section.offsetTop; });
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            ticking = false;
            var y = window.scrollY;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            if (bar) {
                var track = bar.parentNode.clientHeight - 1;
                bar.style.transform = "translateY(" + Math.round(track * (max > 0 ? Math.min(y / max, 1) : 0)) + "px)";
            }

            // remember where the reader is, so Back/Forward can return here
            if (Math.abs(y - lastSavedY) > 40) {
                lastSavedY = y;
                try {
                    history.replaceState(Object.assign({}, history.state || {}, { y: Math.round(y) }), "");
                } catch (e) { }
            }

            var here = null;
            for (var i = 0; i < sections.length; i++) {
                if (tops[i] - window.innerHeight * 0.35 <= y) here = sections[i].id;
            }
            // The last section owns the end of the document. Its top can sit
            // further down than the page is able to scroll, so its threshold is
            // never crossed and the rail would otherwise stay on the section
            // before it all the way to the footer.
            if (max > 0 && y >= max - 2 && sections.length) {
                here = sections[sections.length - 1].id;
            }
            navLinks.forEach(function (a) {
                a.classList.toggle("is-active", a.getAttribute("href") === "#" + here);
            });
        });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { measure(); onScroll(); }, { passive: true });
    measure();
    onScroll();

    // headline that steps aside: words lean away from the pointer and settle back
    (function stepsAside() {
        var h1 = document.querySelector(".intro h1");
        if (!h1) return;
        var force = /[?&]hover(=1)?(&|$)/.test(location.search);
        if (!force && !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (window.innerWidth < 900) return;

        var words = [];
        (function split(node) {
            Array.prototype.slice.call(node.childNodes).forEach(function (c) {
                if (c.nodeType === 3) {
                    var frag = document.createDocumentFragment();
                    c.nodeValue.split(/(\s+)/).forEach(function (t) {
                        if (!t) return;
                        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
                        var w = document.createElement("span");
                        w.className = "w";
                        w.textContent = t;
                        words.push({ el: w, x: 0, y: 0, tx: 0, ty: 0, cx: 0, cy: 0 });
                        frag.appendChild(w);
                    });
                    node.replaceChild(frag, c);
                } else if (c.nodeType === 1 && c.className !== "w") {
                    split(c);
                }
            });
        })(h1);

        var RADIUS = 150, PUSH = 26;
        var px = -9999, py = -9999, inside = false, running = false;

        function measure() {
            words.forEach(function (w) {
                var r = w.el.getBoundingClientRect();
                w.cx = r.left + r.width / 2;
                w.cy = r.top + r.height / 2;
            });
        }

        function frame() {
            var busy = false;
            words.forEach(function (w) {
                var dx = w.cx - px, dy = w.cy - py;
                var d = Math.hypot(dx, dy);
                if (inside && d < RADIUS && d > 0.1) {
                    var force = 1 - d / RADIUS;
                    w.tx = (dx / d) * PUSH * force;
                    w.ty = (dy / d) * PUSH * force * 0.55;
                } else {
                    w.tx = 0;
                    w.ty = 0;
                }
                w.x += (w.tx - w.x) * 0.16;
                w.y += (w.ty - w.y) * 0.16;
                if (Math.abs(w.x) < 0.06 && Math.abs(w.y) < 0.06 && w.tx === 0) {
                    if (w.el.style.transform) w.el.style.transform = "";
                } else {
                    w.el.style.transform = "translate3d(" + w.x.toFixed(2) + "px," + w.y.toFixed(2) + "px,0)";
                    busy = true;
                }
            });
            if (busy || inside) requestAnimationFrame(frame);
            else running = false;
        }

        h1.addEventListener("pointermove", function (e) {
            if (e.pointerType !== "mouse") return;
            px = e.clientX;
            py = e.clientY;
            if (!inside) { inside = true; measure(); }
            if (!running) { running = true; requestAnimationFrame(frame); }
        }, { passive: true });

        h1.addEventListener("pointerleave", function () {
            inside = false;
            px = py = -9999;
        });

        window.addEventListener("scroll", function () { if (inside) measure(); }, { passive: true });
        window.addEventListener("resize", function () { if (inside) measure(); }, { passive: true });
    })();

    // ---------------------------------------------------------------- pointer layer
    var plate = document.getElementById("plate");
    var table = document.querySelector(".lighttable");
    var entries = Array.prototype.slice.call(document.querySelectorAll(".entry"));
    var svgCache = new Map();

    // `?hover=1` forces the pointer layer on, for QA on machines that report
    // no hover input (headless Chrome, some VMs). Harmless otherwise.
    var forceHover = /[?&]hover(=1)?(&|$)/.test(location.search);
    function hoverOK() {
        return !reduce.matches && window.innerWidth > 1000 && (finePointer.matches || forceHover);
    }
    var px = 0, py = 0;      // raw pointer
    var cx = 0, cy = 0;      // eased pointer
    var tx = 0, ty = 0;      // light table
    var running = false;
    var plateFor = null;

    function frame() {
        // plate
        if (plate) {
            cx += (px - cx) * 0.14;
            cy += (py - cy) * 0.14;
            // measure both axes: an image plate is wider than it is tall
            var w = plate.offsetWidth || 220;
            var h = plate.offsetHeight || w;
            var halfW = w / 2;
            var halfH = h / 2;
            var x = Math.min(Math.max(cx + halfW * 0.9, halfW + 8), window.innerWidth - halfW - 8);
            var y = Math.min(Math.max(cy - halfH * 0.55, halfH + 8), window.innerHeight - halfH - 8);
            plate.style.transform = "translate3d(" + (x - halfW) + "px," + (y - halfH) + "px,0)";
        }
        // light table trails a little behind the cursor
        if (table && table.classList.contains("on")) {
            tx += (px - tx) * 0.18;
            ty += (py - ty) * 0.18;
            table.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
        }
        var settled = Math.abs(px - cx) + Math.abs(py - cy) < 0.4 &&
            (!table || !table.classList.contains("on") || Math.abs(px - tx) + Math.abs(py - ty) < 0.4);
        if (settled) { running = false; return; }
        requestAnimationFrame(frame);
    }

    function kick() {
        if (!running) { running = true; requestAnimationFrame(frame); }
    }

    function showPlate(entry, event) {
        if (!plate || !hoverOK()) return;
        if (plateFor !== entry) {
            plateFor = entry;
            if (!svgCache.has(entry)) {
                var art = entry.querySelector(".e-plate svg, .e-plate img");
                if (!art) return;
                svgCache.set(entry, art.outerHTML);
            }
            var inner = plate.querySelector(".plate-inner");
            inner.innerHTML = svgCache.get(entry);
            plate.classList.add("on");
            cx = px = event.clientX;
            cy = py = event.clientY;
            kick();
        }
    }

    // The pointer layer lives inside the Selected work area only:
    // the plate appears over a row and disappears the moment the pointer
    // leaves that section (or the page scrolls under it).
    var workArea = document.getElementById("work");

    function hidePlate() {
        if (plate) plate.classList.remove("on");
        plateFor = null;
    }
    function clearPointerLayer() {
        hidePlate();
        if (table) table.classList.remove("on");
    }

    function workAt(target) {
        var el = target && target.closest ? target.closest("#work") : null;
        return !!el || !workArea;
    }

    document.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        px = e.clientX;
        py = e.clientY;

        if (!hoverOK() || !workAt(e.target)) { clearPointerLayer(); return; }

        if (table) table.classList.add("on");

        var row = e.target.closest ? e.target.closest(".entry summary") : null;
        if (row) showPlate(row.closest(".entry") || row.parentNode, e);
        else hidePlate();

        kick();
    }, { passive: true });

    // moving down the page under a still pointer would leave a stale plate
    window.addEventListener("scroll", function () {
        if (plateFor || (table && table.classList.contains("on"))) clearPointerLayer();
    }, { passive: true });

    document.addEventListener("pointerleave", clearPointerLayer);
    window.addEventListener("blur", clearPointerLayer);

    window.addEventListener("resize", function () {
        if (!hoverOK()) clearPointerLayer();
    }, { passive: true });

    // ---------------------------------------------------------------- linkable entries
    entries.forEach(function (entry, i) {
        entry.id = "work-" + (i + 1);
        if (location.hash === "#" + entry.id) entry.open = true;
        entry.addEventListener("toggle", function () {
            // carry the saved offset through the rewrite so Back can still restore it
            var state = { y: Math.round(window.scrollY) };
            if (entry.open) history.replaceState(state, "", "#" + entry.id);
            else if (location.hash === "#" + entry.id) history.replaceState(state, "", location.pathname);
        });
    });

    // Landing, once the entry ids exist: a hash wins (an entry first, then a
    // section), otherwise the top of the page. Every jump is `instant` — the
    // sheet scrolls smoothly by default, and a correction on load should never
    // play as an animation the reader did not ask for.
    // Within-document Back/Forward: "manual" restoration means the page has to
    // put itself back, so the offset is remembered on each history entry and
    // replayed on popstate.
    var lastSavedY = -1;
    window.addEventListener("popstate", function () {
        var state = history.state;
        if (state && typeof state.y === "number") {
            window.scrollTo({ top: state.y, behavior: "instant" });
            lastSavedY = state.y;
        }
    });

    (function land() {
        if (cameFromHistory) return;

        function jump(el) {
            if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
            else window.scrollTo({ top: 0, behavior: "instant" });
        }

        var hash = location.hash;
        if (hash && hash.length > 1) {
            var opened = entries.filter(function (e) { return "#" + e.id === hash; })[0];
            if (opened) {
                opened.open = true;
                // the panel only gains its height once the toggle has applied
                requestAnimationFrame(function () { jump(opened); });
                return;
            }
            var section = document.getElementById(hash.slice(1));
            if (section) {
                jump(section);
                return;
            }
        }
        jump(null);
    })();

    // ---------------------------------------------------------------- split-flap board
    // Availability as an airport board: each cell flips through a random glyph
    // before settling. One pass, on first sight, transform-only.
    (function board() {
        var host = document.querySelector("#board .board-cells");
        var box = document.getElementById("board");
        if (!host || !box) return;

        var TEXT = "2 SLOTS OPEN · MAR 2026";
        var CELL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

        var cells = TEXT.split("").map(function (ch) {
            var c = document.createElement("span");
            c.className = "board-cell" + (ch === " " ? " is-gap" : "");
            c.textContent = ch === " " ? "" : (reduce ? ch : " ");
            host.appendChild(c);
            return c;
        });

        if (reduce) return;

        var run = false;
        function play() {
            if (run) return;
            run = true;
            cells.forEach(function (cell, i) {
                if (cell.classList.contains("is-gap")) return;
                setTimeout(function () {
                    cell.classList.add("flip");
                    setTimeout(function () {
                        cell.textContent = TEXT.charAt(i);
                        cell.classList.remove("flip");
                    }, 110);
                }, i * 45);
            });
        }

        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) { play(); io.disconnect(); }
                });
            }, { threshold: 0.4 });
            io.observe(box);
        } else {
            play();
        }
    })();

    // ---------------------------------------------------------------- live cursors
    // Presence over Server-Sent Events: the page is served with content="on"
    // only by server.js, so a plain static host never opens the stream.
    (function live() {
        var meta = document.querySelector('meta[name="live-cursors"]');
        if (!meta || meta.getAttribute("content") !== "on") return;
        if (!("EventSource" in window)) return;
        if (!/[?&]hover(=1)?(&|$)/.test(location.search) &&
            !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

        var layer = document.getElementById("live");
        if (!layer) return;

        var id = sessionStorage.getItem("live-id");
        if (!id) {
            id = Math.random().toString(36).slice(2, 8);
            sessionStorage.setItem("live-id", id);
        }

        var marks = new Map();
        var count = document.getElementById("live-count");

        function tally() {
            if (!count) return;
            var n = marks.size;
            count.hidden = n === 0;
            count.textContent = n === 1 ? "1 reading now" : n + " reading now";
        }

        function mark(pid) {
            var el = marks.get(pid);
            if (el) return el;
            el = document.createElement("div");
            el.className = "live-cursor";
            el.innerHTML = "<i></i><b>guest " + pid.slice(0, 3) + "</b>";
            layer.appendChild(el);
            marks.set(pid, el);
            tally();
            return el;
        }

        function place(pid, x, y) {
            var el = mark(pid);
            el.style.transform = "translate3d(" + (x * innerWidth).toFixed(1) + "px," + (y * innerHeight).toFixed(1) + "px,0)";
            el._pos = [x, y];
        }

        var source = new EventSource("/presence");
        source.onmessage = function (e) {
            var m;
            try { m = JSON.parse(e.data); } catch (err) { return; }
            if (m.t === "roster") {
                m.people.forEach(function (p) { if (p.id !== id) place(p.id, p.x, p.y); });
            } else if (m.t === "move" || m.t === "join") {
                if (m.id !== id) place(m.id, m.x, m.y);
            } else if (m.t === "leave") {
                var el = marks.get(m.id);
                if (el) { el.remove(); marks.delete(m.id); tally(); }
            }
        };

        window.addEventListener("resize", function () {
            marks.forEach(function (el, pid) {
                if (el._pos) place(pid, el._pos[0], el._pos[1]);
            });
        }, { passive: true });

        var last = 0;
        document.addEventListener("pointermove", function (e) {
            var now = performance.now();
            if (now - last < 80) return;
            last = now;
            var body = JSON.stringify({ id: id, x: e.clientX / innerWidth, y: e.clientY / innerHeight });
            try { fetch("/cursor", { method: "POST", body: body, keepalive: true }).catch(function () { }); } catch (err) { }
        }, { passive: true });
    })();

    // ---------------------------------------------------------------- print: open everything
    var opened = [];
    window.addEventListener("beforeprint", function () {
        opened = entries.filter(function (e) { return !e.open; });
        opened.forEach(function (e) { e.open = true; });
    });
    window.addEventListener("afterprint", function () {
        opened.forEach(function (e) { e.open = false; });
        opened = [];
    });
})();