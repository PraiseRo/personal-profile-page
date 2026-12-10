/**
 * Static host + live cursor presence.
 *
 * No dependencies: plain http, Server-Sent Events out, tiny POSTs in.
 * `node server.js` → http://localhost:4321 (see the `phone` URL it prints)
 *
 * /presence        SSE stream of cursor positions (one JSON event per message)
 * /cursor          POST {id, x, y} — x and y normalised to 0..1
 */
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = __dirname;
const PORT = process.env.PORT || 4321;
const IDLE_MS = 25000;
const MAX_BODY = 512;

const TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".woff2": "font/woff2",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".ico": "image/x-icon",
    ".txt": "text/plain; charset=utf-8",
    ".json": "application/json",
};

/** id -> {x, y, seen} */
const people = new Map();
let listeners = new Set();

function send(res, row) {
    try {
        res.write("data: " + JSON.stringify(row) + "\n\n");
    } catch (e) {
        listeners.delete(res);
    }
}

function broadcast(row, except) {
    for (const res of listeners) {
        if (res !== except) send(res, row);
    }
}

function roster() {
    const now = Date.now();
    const out = [];
    for (const [id, p] of people) {
        if (now - p.seen < IDLE_MS) out.push({ id, x: p.x, y: p.y });
    }
    return out;
}

function presence(req, res) {
    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-store",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
    });
    res.write("retry: 4000\n\n");
    listeners.add(res);
    send(res, { t: "roster", people: roster() });

    const beat = setInterval(() => {
        try { res.write(": ping\n\n"); } catch (e) { /* closed */ }
    }, 20000);

    req.on("close", () => {
        clearInterval(beat);
        listeners.delete(res);
    });
}

function cursor(req, res) {
    let body = "";
    let tooBig = false;
    req.on("data", (chunk) => {
        body += chunk;
        if (body.length > MAX_BODY) { tooBig = true; req.destroy(); }
    });
    req.on("end", () => {
        res.writeHead(tooBig ? 413 : 204, { "Cache-Control": "no-store" });
        res.end();
        if (tooBig) return;

        let msg;
        try { msg = JSON.parse(body); } catch (e) { return; }
        if (!msg || typeof msg.id !== "string" || msg.id.length > 40) return;
        const x = Math.max(0, Math.min(1, Number(msg.x)));
        const y = Math.max(0, Math.min(1, Number(msg.y)));
        if (!isFinite(x) || !isFinite(y)) return;

        const known = people.has(msg.id);
        people.set(msg.id, { x, y, seen: Date.now() });
        broadcast({ t: known ? "move" : "join", id: msg.id, x, y }, res);
    });
}

function file(req, res) {
    let url;
    try {
        url = decodeURIComponent(req.url.split("?")[0]);
    } catch (e) {
        res.writeHead(400, { "Content-Type": "text/plain" }).end("Bad request");
        return;
    }
    const rel = url === "/" ? "index.html" : url.replace(/^\/+/, "");
    const abs = path.join(ROOT, rel);

    // path.sep matters: without it "/.." can resolve to a sibling folder whose
    // name merely starts with ROOT (personal-profile-page-evil).
    if (abs !== ROOT && !abs.startsWith(ROOT + path.sep)) {
        res.writeHead(403).end("Forbidden");
        return;
    }

    fs.readFile(abs, (err, buf) => {
        if (err) {
            res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
            return;
        }
        const ext = path.extname(abs).toLowerCase();
        const type = TYPES[ext] || "application/octet-stream";

        // the presence script only runs when this server is the one serving the page
        if (ext === ".html") {
            buf = Buffer.from(buf.toString("utf8").replace('content="off"', 'content="on"'));
        }
        res.writeHead(200, {
            "Content-Type": type,
            "Cache-Control": /^\.(html|js|css)$/.test(ext) ? "no-store" : "public, max-age=86400",
        });
        res.end(buf);
    });
}

const server = http.createServer((req, res) => {
    if (req.url.split("?")[0] === "/presence") return presence(req, res);
    if (req.url.split("?")[0] === "/cursor" && req.method === "POST") return cursor(req, res);
    file(req, res);
});

setInterval(() => {
    const now = Date.now();
    for (const [id, p] of people) {
        if (now - p.seen > IDLE_MS) {
            people.delete(id);
            broadcast({ t: "leave", id });
        }
    }
}, 5000).unref();

/** Every non-internal IPv4 address, so you can open the site from a phone. */
function lanUrls(port) {
    const out = [];
    for (const list of Object.values(os.networkInterfaces())) {
        for (const net of list || []) {
            if (net.family === "IPv4" && !net.internal) out.push("http://" + net.address + ":" + port);
        }
    }
    return out;
}

// 0.0.0.0 = listen on the Wi-Fi/LAN interface too, not just loopback.
server.listen(PORT, "0.0.0.0", () => {
    console.log("local  http://localhost:" + PORT);
    const lan = lanUrls(PORT);
    if (lan.length) for (const url of lan) console.log("phone  " + url);
});