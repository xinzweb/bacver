// Check the built site: every internal link and anchor resolves, no scripts,
// no external assets. Exits non-zero on the first kind of failure found.
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, posix } from "node:path";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const errors = [];

async function exists(p) {
  try { return (await stat(p)).isFile(); } catch { return false; }
}

async function htmlFiles(dir, prefix = "") {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) out.push(...(await htmlFiles(join(dir, e.name), `${prefix}${e.name}/`)));
    else if (e.name.endsWith(".html")) out.push(`${prefix}${e.name}`);
  }
  return out;
}

const idCache = new Map();
async function idsOf(rel) {
  if (!idCache.has(rel)) {
    const html = await readFile(join(dist, rel), "utf8");
    idCache.set(rel, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(rel);
}

// Map a URL path to the file the asset server would serve.
async function resolve(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath); } catch { return null; }
  const candidates = p.endsWith("/")
    ? [`${p}index.html`]
    : [p, `${p}.html`, `${p}/index.html`];
  for (const c of candidates) {
    const rel = c.replace(/^\//, "");
    if (rel && (await exists(join(dist, rel)))) return rel;
  }
  return null;
}

const pages = await htmlFiles(dist);
if (!pages.includes("index.html")) errors.push("dist/index.html is missing");

for (const page of pages) {
  const html = await readFile(join(dist, page), "utf8");
  if (/<script\b/i.test(html)) errors.push(`${page}: contains a <script> tag`);
  if (/<(iframe|form)\b/i.test(html)) errors.push(`${page}: contains an iframe or form`);
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${page}: missing <title>`);

  // Anything that loads from another host (stylesheet, image, media, frame) is a failure.
  for (const m of html.matchAll(/<(?:link|img|source|video|audio|iframe|object|embed)\b[^>]*>/gi)) {
    if (/(?:href|src)="(?:https?:)?\/\//i.test(m[0])) errors.push(`${page}: external asset in ${m[0]}`);
  }

  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const url = m[1];
    if (/^(https?:)?\/\//.test(url)) continue;
    if (/^(mailto:|tel:)/.test(url)) continue;
    const [beforeFrag, frag] = url.split("#");
    const pathPart = beforeFrag.split("?")[0];
    let target;
    if (pathPart === "") target = page;
    else {
      const abs = pathPart.startsWith("/")
        ? pathPart
        : posix.join("/", posix.dirname(page), pathPart);
      target = await resolve(abs);
      if (!target) { errors.push(`${page}: broken link ${url}`); continue; }
    }
    if (frag && target.endsWith(".html") && !(await idsOf(target)).has(frag)) {
      errors.push(`${page}: broken anchor ${url}`);
    }
  }
}

for (const f of ["style.css", "_headers", "404.html", "spec/en.md"]) {
  if (!(await exists(join(dist, f)))) errors.push(`dist/${f} is missing`);
}

if (errors.length) {
  console.error(errors.map((e) => `FAIL ${e}`).join("\n"));
  process.exit(1);
}
console.log(`ok: ${pages.length} page(s), links and anchors resolve`);
