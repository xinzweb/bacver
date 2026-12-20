// Build the static site: spec/en.md -> dist/index.html, plus CSS, 404 page,
// headers and a copy of the raw markdown. The only dependency is `marked`.
import { mkdir, readFile, writeFile, copyFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Marked } from "marked";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const seen = new Set();
const marked = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      const base = slugify(inner) || "section";
      let id = base;
      for (let n = 2; seen.has(id); n++) id = `${base}-${n}`;
      seen.add(id);
      return `<h${depth} id="${id}"><a class="anchor" href="#${id}">${inner}</a></h${depth}>\n`;
    },
  },
});

const source = await readFile(join(root, "spec", "en.md"), "utf8");
const titleMatch = source.match(/^# (.+)$/m);
if (!titleMatch) throw new Error("spec/en.md must start with a '# title' line");
const title = titleMatch[1].trim();
const summary = "A short spec for version numbers where MAJOR moves only when something a caller relies on breaks or is taken away.";

const body = marked.parse(source);
const template = await readFile(join(root, "site", "template.html"), "utf8");
const page = template
  .replaceAll("{{title}}", escapeHtml(title))
  .replaceAll("{{description}}", escapeHtml(summary))
  .replace("{{content}}", () => body);

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, "spec"), { recursive: true });
await writeFile(join(dist, "index.html"), page);
await writeFile(join(dist, "404.html"), await readFile(join(root, "site", "404.html"), "utf8"));
await copyFile(join(root, "site", "style.css"), join(dist, "style.css"));
await copyFile(join(root, "site", "_headers"), join(dist, "_headers"));
await copyFile(join(root, "spec", "en.md"), join(dist, "spec", "en.md"));
console.log(`built dist/ (${Buffer.byteLength(page)} bytes index.html)`);
