/**
 * Snapshot the public GitHub repos this portfolio shows.
 *
 *   node scripts/fetch-repos.js
 *
 * Writes data/repos.json and downloads each repo's Open Graph card to
 * assets/previews/<slug>.png. No dependencies, no token — every repo listed
 * here is public, so the unauthenticated REST API is enough.
 *
 * Re-run this after pushing something you want reflected on the page. If the
 * API fails the script exits non-zero and leaves the existing snapshot alone.
 */

const fs = require("fs");
const path = require("path");

const OWNER = "PraiseRo";
const API = "https://api.github.com";

/**
 * The projects to show, in display order, with the one thing the API cannot
 * tell us: the short discipline label under each title.
 */
const CURATION = [
    { repo: "JamLock", label: "Real-time audio" }
];

const ROOT = path.join(__dirname, "..");
const DATA_OUT = path.join(ROOT, "data", "repos.json");
const PREVIEW_DIR = path.join(ROOT, "assets", "previews");

const HEADERS = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "praise-portfolio-snapshot"
};

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// A hand-placed .webp screenshot wins over the generated .png card. Reading the
// extension off the disk is what keeps `preview` from naming a file that does
// not exist — the old build always claimed `.png`, even when the page used .webp.
const PREVIEW_EXTS = [".webp", ".png"];
function previewFor(name) {
    const base = path.join(PREVIEW_DIR, slug(name));
    for (const ext of PREVIEW_EXTS) {
        if (fs.existsSync(base + ext)) return `assets/previews/${slug(name)}${ext}`;
    }
    return `assets/previews/${slug(name)}.png`;
}

async function main() {
    const res = await fetch(`${API}/users/${OWNER}/repos?per_page=100&sort=updated`, { headers: HEADERS });
    if (!res.ok) {
        throw new Error(`GitHub API ${res.status} ${res.statusText} — snapshot left unchanged`);
    }
    const all = await res.json();
    const byName = new Map(all.map((r) => [r.name, r]));

    const repos = [];
    const missing = [];

    for (const { repo, label } of CURATION) {
        const r = byName.get(repo);
        if (!r) {
            missing.push(repo);
            continue;
        }
        repos.push({
            name: r.name,
            title: r.name === "Project-P-" ? "Project P" : r.name,
            label,
            description: r.description || "",
            language: r.language || "",
            stars: r.stargazers_count,
            updated: (r.pushed_at || "").slice(0, 10),
            url: r.html_url,
            homepage: r.homepage || "",
            preview: previewFor(r.name)
        });
    }

    if (missing.length) {
        throw new Error(`Not found on ${OWNER}: ${missing.join(", ")} — snapshot left unchanged`);
    }

    fs.mkdirSync(path.dirname(DATA_OUT), { recursive: true });
    fs.mkdirSync(PREVIEW_DIR, { recursive: true });

    // previews: first-party copies of GitHub's rendered repo cards
    await Promise.all(repos.map(async (repo) => {
        const target = path.join(ROOT, repo.preview);
        // never clobber a real screenshot with the generated card
        if (fs.existsSync(target)) {
            console.log(`  preview kept (already present): ${repo.preview}`);
            return;
        }
        const url = `https://opengraph.githubassets.com/1/${OWNER}/${repo.name}`;
        try {
            const img = await fetch(url, { headers: HEADERS });
            if (!img.ok) return console.warn(`  preview skipped (${img.status}): ${repo.name}`);
            const buf = Buffer.from(await img.arrayBuffer());
            fs.writeFileSync(path.join(ROOT, repo.preview), buf);
            console.log(`  preview ${(buf.length / 1024).toFixed(0)} KB: ${repo.preview}`);
        } catch (e) {
            console.warn(`  preview skipped (${e.message}): ${repo.name}`);
        }
    }));

    const snapshot = { owner: OWNER, generated: new Date().toISOString(), repos };
    fs.writeFileSync(DATA_OUT, JSON.stringify(snapshot, null, 2) + "\n");

    console.log(`\nWrote ${repos.length} repos to data/repos.json`);
    for (const r of repos) {
        console.log(`  ${r.title.padEnd(10)} ${r.language.padEnd(12)} ${r.updated}  ${r.label}`);
    }
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
