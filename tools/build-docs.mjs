import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Generate the styled documentation in docs/site/ and sitemap.xml from the
// Markdown sources. The Markdown is the source of truth; never edit
// docs/site/*.html or sitemap.xml by hand.
//   node tools/build-docs.mjs          write the pages and the sitemap
//   node tools/build-docs.mjs --check  fail if a committed file is out of date
//
// Markdown conventions (HTML comments, so GitHub hides them):
//   <!-- docs-page ... -->            page settings, one "key: value" per line:
//                                     kicker, title, description, og-description,
//                                     twitter-description, published and modified
//                                     (YYYY-MM-DD; update "modified" with the content),
//                                     and optional proficiency, h1 (visible heading),
//                                     and schema (WebPage for pages that aren't articles)
//   <!-- section: id [| Label] -->    anchor id and optional sidebar label for the next ## heading
//   <!-- table: Label[; stack] -->    accessible name for the next table; "stack"
//                                     turns rows into cards on narrow screens
//   <!-- read-next -->                render the next list as link cards
//   <!-- experiment --> ... <!-- /experiment -->  copy beside a code sample
// GitHub-style alerts start with > [!NOTE], > [!TIP], or > [!IMPORTANT].
// Prefix the body lines with >, including blank lines between paragraphs.
// An image alone in a paragraph becomes a figure, and its title becomes the
// caption. An image before the first section is the hero image. A raw <img>
// line becomes a narrow phone-sized figure. An animated GIF with a sibling
// <name>-still.png shows that still frame to visitors who prefer reduced motion.
// Links whose labels start with "Download" get the download button style.
// Links to other docs pages and #anchors are checked; a broken one fails the build.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://iam0k.github.io/leitmotif/";
const REPO = "https://github.com/iam0k/leitmotif";
const LINKEDIN = "https://www.linkedin.com/in/kharchenko-bogdan/";
const OUT_DIR = "docs/site";
// A changed stylesheet gets a fresh URL so it loads with the new HTML.
const DOCS_CSS_VERSION = createHash("sha256")
  .update(readFileSync(resolve(root, OUT_DIR, "docs.css"), "utf8").replace(/\r\n/g, "\n"))
  .digest("hex").slice(0, 12);
// The documentation text and images use CC BY 4.0; the code stays under MIT.
const DOCS_LICENSE = "https://creativecommons.org/licenses/by/4.0/";
const PAGES = [
  { src: "docs/overview.md", out: "index.html", nav: "Overview" },
  { src: "docs/case-study.md", out: "case-study.html", nav: "Case study", layout: "case-study" },
  { src: "docs/architecture.md", out: "architecture.html", nav: "Architecture" },
  { src: "docs/sonification.md", out: "sonification.html", nav: "Sonification" },
  { src: "docs/development.md", out: "development.html", nav: "Development" },
  { src: "docs/accessibility.md", out: "accessibility.html", nav: "Accessibility" },
  { src: "docs/security.md", out: "security.html", nav: "Security" },
  { src: "THIRD_PARTY_NOTICES.md", out: "third-party-notices.html", nav: "Credits" },
];
const JS_KEYWORDS = new Set("async await break case catch class const continue default do else export for function if import let new return switch throw try var while".split(" "));

const CALLOUT_START = /^> \[!(NOTE|TIP|IMPORTANT)\]\s*$/;
const CALLOUTS = {
  NOTE: { kind: "note", label: "Note", mark: "♪" },
  TIP: { kind: "tip", label: "Tip", mark: "♫" },
  IMPORTANT: { kind: "important", label: "Important", mark: "ƒ" },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => esc(s).replace(/"/g, "&quot;");
const plain = (s) => s.replace(/`([^`]*)`/g, "$1").replace(/\*\*?([^*]+)\*\*?/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
// GitHub's heading anchors, so Markdown links like file.md#heading keep working.
const githubSlug = (heading) => plain(heading).trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");

/* ---------- parsing ---------- */
function parse(page){
  const text = readFileSync(resolve(root, page.src), "utf8").replace(/\r\n/g, "\n");
  const meta = {};
  const body = text.replace(/^<!-- docs-page\n([\s\S]*?)-->\n/, (match, block) => {
    for (const line of block.split("\n")) {
      const m = line.match(/^([a-z0-9-]+):\s*(.*)$/);
      if (m) meta[m[1]] = m[2];
    }
    // Keep the line count so error messages point at the right Markdown line.
    return "\n".repeat(match.split("\n").length - 1);
  });
  for (const key of ["kicker", "title", "description", "og-description", "twitter-description", "published", "modified"]) {
    if (!meta[key]) throw new Error(`${page.src}: missing "${key}" in the docs-page comment`);
  }
  for (const key of ["published", "modified"]) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta[key])) throw new Error(`${page.src}: "${key}" must be YYYY-MM-DD`);
  }
  const blocks = parseBlocks(body.split("\n"), page.src);
  const h1 = blocks.findIndex((b) => b.type === "h1");
  if (h1 < 0) throw new Error(`${page.src}: missing # heading`);
  const title = blocks[h1].text;
  const lede = blocks.slice(h1 + 1).find((b) => b.type === "p");
  if (!lede) throw new Error(`${page.src}: missing lede paragraph after the # heading`);
  const intro = [], sections = [];
  let current = null;
  for (const block of blocks.slice(h1 + 1)) {
    if (block === lede) continue;
    if (block.type === "h2") {
      const id = block.section?.id || githubSlug(block.text);
      current = { id, label: block.section?.label || plain(block.text), heading: block.text, slug: githubSlug(block.text), blocks: [] };
      sections.push(current);
    } else (current ? current.blocks : intro).push(block);
  }
  // The visible h1 drops the "Leitmotif overview:" style prefix that names the
  // product for readers on GitHub.
  const h1Text = meta.h1 || (title.includes(": ") ? title.slice(title.indexOf(": ") + 2) : title);
  // Map GitHub's heading slugs to the ids on the generated page. Sections use
  // their own ids; ### headings keep their slugs.
  const anchors = new Map(sections.map((s) => [s.slug, s.id]));
  const ids = new Set(sections.map((s) => s.id));
  for (const id of ids) if (!anchors.has(id)) anchors.set(id, id);
  const walk = (list) => list.forEach((block) => {
    if (block.type === "h3") {
      let id = githubSlug(block.text);
      for (let n = 1; ids.has(id); n++) id = `${githubSlug(block.text)}-${n}`;
      block.id = id;
      ids.add(id);
      anchors.set(id, id);
    }
    if (block.blocks) walk(block.blocks);
  });
  walk(intro);
  sections.forEach((s) => walk(s.blocks));
  return { ...page, meta, h1: h1Text[0].toUpperCase() + h1Text.slice(1), lede, intro, sections, anchors };
}

// GitHub-flavored table rows: split on unescaped pipes, and \| is a literal pipe.
function tableCells(row){
  const cells = [""];
  const text = row.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  for (let k = 0; k < text.length; k++) {
    if (text[k] === "\\" && text[k + 1] === "|") { cells[cells.length - 1] += "|"; k++; }
    else if (text[k] === "|") cells.push("");
    else cells[cells.length - 1] += text[k];
  }
  return cells.map((c) => c.trim());
}

function parseBlocks(lines, src, base = 0){
  const blocks = [];
  let pending = {};
  let i = 0;
  const isBlockStart = (line) => CALLOUT_START.test(line) || /^(#{1,3} |```|\||<!--|<details|<\/details|<img |\s*([-*]|\d+\.) )/.test(line);
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(/^<!-- section: ([\w-]+)(?: \| (.+?))? -->$/))) { pending.section = { id: m[1], label: m[2] }; i++; continue; }
    if ((m = line.match(/^<!-- table: (.+?)(; stack)? -->$/))) { pending.table = { label: m[1], stack: !!m[2] }; i++; continue; }
    if (line === "<!-- read-next -->") { pending.readNext = true; i++; continue; }
    if (line === "<!-- experiment -->") {
      const end = lines.indexOf("<!-- /experiment -->", i);
      if (end < 0) throw new Error(`${src}:${base + i + 1}: unclosed experiment block`);
      blocks.push({ type: "experiment", blocks: parseBlocks(lines.slice(i + 1, end), src, base + i + 1) });
      i = end + 1; continue;
    }
    if (line.startsWith("<!--")) {
      const end = lines.findIndex((l, k) => k >= i && l.includes("-->"));
      if (end < 0) throw new Error(`${src}:${base + i + 1}: unclosed HTML comment`);
      i = end + 1; continue;
    }
    if ((m = line.match(/^(#{1,3}) (.*)$/))) {
      blocks.push({ type: "h" + m[1].length, text: m[2], section: pending.section });
      pending = {}; i++; continue;
    }
    if ((m = line.match(CALLOUT_START))) {
      const start = ++i;
      const body = [];
      while (i < lines.length && /^>(?:\s|$)/.test(lines[i]) && !CALLOUT_START.test(lines[i])) {
        body.push(lines[i++].replace(/^> ?/, ""));
      }
      const content = parseBlocks(body, src, base + start);
      if (!content.length) throw new Error(`${src}:${base + start}: empty callout`);
      blocks.push({ type: "callout", ...CALLOUTS[m[1]], blocks: content });
      continue;
    }
    if ((m = line.match(/^```\s*([^\s`]*)/))) {
      // The info string's first word is the language, as on GitHub.
      const end = lines.findIndex((l, k) => k > i && /^```\s*$/.test(l));
      if (end < 0) throw new Error(`${src}:${base + i + 1}: unclosed code fence`);
      blocks.push({ type: "code", lang: m[1], text: lines.slice(i + 1, end).join("\n") });
      i = end + 1; continue;
    }
    if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]);
      if (!pending.table) throw new Error(`${src}:${base + i - rows.length + 1}: table without a <!-- table: Label --> comment`);
      blocks.push({ type: "table", head: tableCells(rows[0]), rows: rows.slice(2).map(tableCells), ...pending.table });
      pending = {}; continue;
    }
    if (line.startsWith("<details")) {
      const end = lines.indexOf("</details>", i);
      const summary = lines[i + 1].match(/^<summary>(.*)<\/summary>$/);
      if (end < 0 || !summary) throw new Error(`${src}:${base + i + 1}: expected <details>, <summary>…</summary>, …, </details>`);
      blocks.push({ type: "details", summary: summary[1], blocks: parseBlocks(lines.slice(i + 2, end), src, base + i + 2) });
      i = end + 1; continue;
    }
    if (line.startsWith("<img ")) {
      const get = (name) => line.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
      blocks.push({ type: "rawImage", src: get("src"), alt: get("alt") ?? "", caption: get("title") });
      i++; continue;
    }
    if ((m = line.match(/^\s*([-*]|\d+\.) /))) {
      const ordered = /\d/.test(m[1]), items = [];
      while (i < lines.length && (m = lines[i].match(/^\s*([-*]|\d+\.) (.*)$/))) {
        let item = m[2]; i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.) /.test(lines[i])) item += " " + lines[i++].trim();
        items.push(item);
      }
      blocks.push({ type: pending.readNext ? "readNext" : ordered ? "ol" : "ul", items });
      pending = {}; continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !(para.length && isBlockStart(lines[i]))) para.push(lines[i++].trim());
    const text = para.join(" ");
    const image = text.match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/);
    blocks.push(image ? { type: "image", alt: image[1], src: image[2], caption: image[3] } : { type: "p", text });
  }
  return blocks;
}

/* ---------- links and images ---------- */
function anchorId(hash, target, page){
  const id = target.anchors.get(hash);
  if (!id) throw new Error(`${page.src}: link to a missing heading #${hash} in ${target.src}`);
  return id;
}

function linkTarget(href, page, pages){
  if (/^[a-z]+:/i.test(href)) return href;
  const [path, hash] = href.split("#");
  if (!path) return "#" + anchorId(hash, page, page);
  const repoPath = posix.normalize(posix.join(posix.dirname(page.src), path));
  const target = pages.find((p) => p.src === repoPath);
  if (target) return (target.out === page.out ? "" : target.out) + (hash ? "#" + anchorId(hash, target, page) : "");
  if (repoPath === "README.md") return REPO + (hash ? "#" + hash : "");
  let isDir = path.endsWith("/") || path === ".";
  try { isDir ||= statSync(resolve(root, repoPath)).isDirectory(); } catch { throw new Error(`${page.src}: broken link ${href}`); }
  // GitHub Pages lists no directories, so link those to the repository.
  if (isDir) return `${REPO}/tree/main/${repoPath.replace(/\/$/, "")}`;
  // GitHub Pages serves a file without an extension, such as LICENSE, as a download.
  if (!posix.extname(repoPath)) return `${REPO}/blob/main/${repoPath}` + (hash ? "#" + hash : "");
  return relative(resolve(root, OUT_DIR), resolve(root, repoPath)).split("\\").join("/") + (hash ? "#" + hash : "");
}

function imageSize(file){
  const data = readFileSync(file);
  if (data.subarray(1, 4).toString() === "PNG") return [data.readUInt32BE(16), data.readUInt32BE(20)];
  if (data.subarray(0, 3).toString() === "GIF") return [data.readUInt16LE(6), data.readUInt16LE(8)];
  const svg = data.toString("utf8");
  const box = svg.match(/viewBox="[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)"/);
  if (box) return [Math.round(+box[1]), Math.round(+box[2])];
  throw new Error(`Unknown image size: ${file}`);
}

/* ---------- rendering ---------- */
function inline(text, page, pages){
  const codes = [];
  let out = text.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(`<code>${esc(code)}</code>`) - 1}\u0000`);
  // The text is escaped before links are found, so unescape each href before
  // escaping it once for the attribute.
  const unesc = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  out = esc(out)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      const target = attr(linkTarget(unesc(href), page, pages));
      if (!/^Download\b/i.test(plain(label).trim())) return `<a href="${target}">${label}</a>`;
      return `<a class="docs-download" href="${target}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/></svg><span>${label}</span></a>`;
    })
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\s][^*]*?)\*/g, "<em>$1</em>");
  return out.replace(/\u0000(\d+)\u0000/g, (_, n) => codes[n]);
}

function highlight(code, lang){
  if (!/^(js|javascript|ts)$/.test(lang)) return esc(code);
  return code.replace(/([A-Za-z_$][\w$]*)|(\d+(?:\.\d+)?)|([^A-Za-z_$\d]+)/g, (_, word, num, rest) =>
    word ? `<span class="${JS_KEYWORDS.has(word) ? "code-keyword" : "code-name"}">${word}</span>`
      : num ? `<span class="code-number">${num}</span>` : esc(rest));
}

function figure(block, page, pages, kind, pad){
  const file = posix.normalize(posix.join(posix.dirname(page.src), block.src));
  const [width, height] = imageSize(resolve(root, file));
  const src = attr(linkTarget(block.src, page, pages));
  const img = `<img src="${src}" width="${width}" height="${height}"${kind === "hero" ? "" : ' loading="lazy"'} alt="${attr(block.alt)}">`;
  const cls = kind === "hero" ? ' class="hero-figure"' : kind === "phone" ? ' class="phone-figure"' : file.endsWith(".svg") ? ' class="diagram"' : "";
  const lines = [`<figure${cls}>`];
  const still = file.endsWith(".gif") ? file.replace(/\.gif$/, "-still.png") : null;
  if (kind === "hero") lines.push(`  <a class="hero-image" href="${src}">`, `    ${img}`, "  </a>");
  else if (still && existsSync(resolve(root, still))) {
    const stillSrc = attr(linkTarget(block.src.replace(/\.gif$/, "-still.png"), page, pages));
    lines.push("  <picture>", `    <source srcset="${stillSrc}" media="(prefers-reduced-motion: reduce)">`, `    ${img}`, "  </picture>");
  }
  else lines.push(`  ${img}`);
  if (block.caption) lines.push(`  <figcaption>${inline(block.caption, page, pages)}</figcaption>`);
  lines.push("</figure>");
  return lines.map((l) => pad + l).join("\n");
}

function table(block, page, pages, pad){
  const cell = (c) => inline(c, page, pages);
  const lines = [`<div class="table-frame">`];
  if (block.stack) {
    lines.push(`  <table class="table-stack" role="table" aria-label="${attr(block.label)}">`,
      `    <thead role="rowgroup"><tr role="row">${block.head.map((h) => `<th scope="col" role="columnheader">${cell(h)}</th>`).join("")}</tr></thead>`,
      `    <tbody role="rowgroup">`);
    for (const row of block.rows) {
      lines.push(`      <tr role="row">`, `        <th scope="row" role="rowheader">${cell(row[0])}</th>`);
      row.slice(1).forEach((c, k) => lines.push(`        <td role="cell"><span class="table-field" aria-hidden="true">${cell(block.head[k + 1])}</span>${cell(c)}</td>`));
      lines.push(`      </tr>`);
    }
  } else {
    lines.push(`  <table aria-label="${attr(block.label)}">`,
      `    <thead><tr>${block.head.map((h) => `<th scope="col">${cell(h)}</th>`).join("")}</tr></thead>`,
      `    <tbody>`);
    for (const row of block.rows) lines.push(`      <tr><th scope="row">${cell(row[0])}</th>${row.slice(1).map((c) => `<td>${cell(c)}</td>`).join("")}</tr>`);
  }
  lines.push(`    </tbody>`, `  </table>`, `</div>`);
  return lines.map((l) => pad + l).join("\n");
}

function render(blocks, page, pages, pad){
  return blocks.map((block) => {
    switch (block.type) {
      case "p": return `${pad}<p>${inline(block.text, page, pages)}</p>`;
      case "h3": return `${pad}<h3 id="${block.id}">${inline(block.text, page, pages)}</h3>`;
      case "ul": case "ol": return [`${pad}<${block.type}>`, ...block.items.map((t) => `${pad}  <li>${inline(t, page, pages)}</li>`), `${pad}</${block.type}>`].join("\n");
      case "code": return `${pad}<pre class="code-block"><code>${highlight(block.text, block.lang)}</code></pre>`;
      case "image": return figure(block, page, pages, "figure", pad);
      case "rawImage": return figure(block, page, pages, "phone", pad);
      case "table": return table(block, page, pages, pad);
      case "callout": return [
        `${pad}<div class="docs-callout docs-callout--${block.kind}" role="note">`,
        `${pad}  <span class="docs-callout-mark" aria-hidden="true">${block.mark}</span>`,
        `${pad}  <div class="docs-callout-copy">`,
        `${pad}    <strong class="docs-callout-label">${block.label}</strong>`,
        render(block.blocks, page, pages, pad + "    "),
        `${pad}  </div>`,
        `${pad}</div>`,
      ].join("\n");
      case "details": return [`${pad}<details class="media-details">`, `${pad}  <summary>${inline(block.summary, page, pages)}</summary>`, render(block.blocks, page, pages, pad + "  "), `${pad}</details>`].join("\n");
      case "readNext": return [`${pad}<div class="read-next">`, ...block.items.map((item) => {
        const m = item.match(/^\[([^\]]+)\]\(([^)]+)\):\s*(.+)$/);
        if (!m) throw new Error(`${page.src}: read-next items look like [Title](link): Description`);
        return `${pad}  <a href="${attr(linkTarget(m[2], page, pages))}"><strong>${inline(m[1], page, pages)}</strong><span>${inline(m[3], page, pages)}</span></a>`;
      }), `${pad}</div>`].join("\n");
      case "experiment": {
        const code = block.blocks.find((b) => b.type === "code");
        const copy = block.blocks.filter((b) => b !== code);
        return [
          `${pad}<div class="experiment">`,
          `${pad}  <div class="experiment-copy">`,
          render(copy, page, pages, pad + "    "),
          `${pad}  </div>`,
          `${pad}  <div class="experiment-code">`,
          `${pad}    <pre><code>${highlight(code.text, code.lang)}</code></pre>`,
          `${pad}    <button class="code-copy-button" type="button" aria-label="Copy code" title="Copy code" hidden>`,
          `${pad}      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`,
          `${pad}        <g class="code-copy-icon"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></g>`,
          `${pad}        <path class="code-copied-icon" d="m5 12 4 4L19 6"/>`,
          `${pad}      </svg>`,
          `${pad}    </button>`,
          `${pad}    <span class="code-copy-status" role="status"></span>`,
          `${pad}  </div>`,
          `${pad}</div>`,
        ].join("\n");
      }
      default: throw new Error(`${page.src}: unexpected ${block.type} block`);
    }
  }).join("\n");
}

function pageHtml(page, pages){
  const url = SITE + OUT_DIR + "/" + (page.out === "index.html" ? "" : page.out);
  const m = page.meta;
  const intro = page.intro.map((b) => b.type === "image" ? figure(b, page, pages, "hero", "        ") : render([b], page, pages, "        "));
  const sections = page.sections.map((s) => [
    `        <section id="${s.id}">`,
    `          <h2>${inline(s.heading, page, pages)}</h2>`,
    render(s.blocks, page, pages, "          "),
    `        </section>`,
  ].join("\n"));
  const article = [
    `        <header class="article-header">`,
    `          <p class="kicker">${esc(m.kicker)}</p>`,
    `          <h1>${esc(page.h1)}</h1>`,
    `          <p class="lede">${inline(page.lede.text, page, pages)}</p>`,
    `        </header>`,
    ...intro.map((b) => "\n" + b),
    ...sections.map((s) => "\n" + s),
  ].join("\n");
  const usesMono = /<code|<pre/.test(article);
  const caseStudy = page.layout === "case-study";
  const mainId = caseStudy ? "case-study" : "guide";
  const breadcrumb = [`{ "@type": "ListItem", "position": 1, "name": "Leitmotif", "item": "${SITE}" }`,
    `{ "@type": "ListItem", "position": 2, "name": "Documentation", "item": "${SITE}${OUT_DIR}/" }`];
  if (page.out !== "index.html") breadcrumb.push(`{ "@type": "ListItem", "position": 3, "name": "${page.nav}", "item": "${url}" }`);
  const json = (s) => JSON.stringify(s);
  // Articles get TechArticle; reference pages such as the credits are plain WebPages.
  const mainNode = m.schema === "WebPage" ? `{
        "@type": "WebPage",
        "@id": "${url}#webpage",
        "name": ${json(page.h1)},` : `{
        "@type": "TechArticle",
        "@id": "${url}#article",
        "headline": ${json(page.h1)},`;
  return `<!doctype html>
<!-- Generated by tools/build-docs.mjs from ${page.src}. Edit the Markdown, not this file. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#F5F5F7" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="../../assets/icons/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="../../assets/icons/favicon-48.png" sizes="48x48" type="image/png">
  <link rel="icon" href="../../assets/icons/icon-192.png" sizes="192x192" type="image/png">
  <link rel="apple-touch-icon" href="../../assets/icons/apple-touch-icon.png">
  <meta name="description" content="${attr(m.description)}">
  <title>${esc(m.title)}</title>
  <link rel="canonical" href="${url}">
  <link rel="license" href="${DOCS_LICENSE}">
  <meta property="og:site_name" content="Leitmotif">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" content="${attr(m.title)}">
  <meta property="og:description" content="${attr(m["og-description"])}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}assets/social-card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Leitmotif: Hear your code. A live spectrogram of a JavaScript snippet playing as music.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${attr(m.title)}">
  <meta name="twitter:description" content="${attr(m["twitter-description"])}">
  <meta name="twitter:image" content="${SITE}assets/social-card.png">
  <meta name="twitter:image:alt" content="Leitmotif: Hear your code. A live spectrogram of a JavaScript snippet playing as music.">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      ${mainNode}
        "description": ${json(m.description)},
        "url": "${url}",${m.schema === "WebPage" ? "" : `\n        "mainEntityOfPage": "${url}",`}
        "image": "${SITE}docs/i/leitmotif-javascript-live-spectrogram.png",
        "inLanguage": "en",
        "datePublished": "${m.published}",
        "dateModified": "${m.modified}",
        "author": { "@type": "Person", "@id": "${SITE}#author", "name": "iam0k", "url": "https://github.com/iam0k" },${m.proficiency ? `\n        "proficiencyLevel": ${json(m.proficiency)},` : ""}
        "license": "${DOCS_LICENSE}",
        "about": { "@id": "${SITE}#application" },
        "isPartOf": { "@id": "${SITE}#website" },
        "breadcrumb": { "@id": "${url}#breadcrumb" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "${url}#breadcrumb",
        "itemListElement": [
          ${breadcrumb.join(",\n          ")}
        ]
      }
    ]
  }
  </script>
  <script src="../../scripts/theme-init.js"></script>
  <link rel="preload" href="../../assets/fonts/onest-latin.woff2" as="font" type="font/woff2" crossorigin>${usesMono ? `
  <link rel="preload" href="../../assets/fonts/jetbrains-mono-latin.woff2" as="font" type="font/woff2" crossorigin>` : ""}
  <link rel="stylesheet" href="../../styles/fonts.css">
  <link rel="stylesheet" href="docs.css?v=${DOCS_CSS_VERSION}">
  <link rel="stylesheet" href="../../styles/site-footer.css">
  <script src="docs-menu.js" defer></script>
  <script src="../../scripts/share-page.js" defer></script>${article.includes('class="code-copy-button"') ? `
  <script src="docs-copy-code.js" defer></script>` : ""}
</head>
<body>
  <a class="skip-link" href="#${mainId}">${caseStudy ? "Skip to the case study" : "Skip to the guide"}</a>
  <header class="site-header">
    <div class="site-width header-inner">
      <a class="brand" href="index.html">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
          <path d="M4 10v4m4-7v10m4-14v18m4-15v12m4-8v4"/>
        </svg>
        Leitmotif
      </a>
      <nav class="header-links" aria-label="Project">
        <a class="try-link" href="../../index.html">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 2.9v10.2L13 8z"/></svg>
          Try Leitmotif
        </a>
      </nav>
    </div>
  </header>

  <div class="site-width docs-layout">
    <aside class="sidebar">
      <nav aria-labelledby="contents-title">
        <p class="sidebar-title" id="contents-title">On this page</p>
${page.sections.map((s) => `        <a href="#${s.id}">${esc(s.label)}</a>`).join("\n")}
      </nav>
      <nav class="related-nav" aria-labelledby="guides-title">
        <p class="sidebar-title" id="guides-title">Documentation</p>
${pages.map((p) => `        <a href="${p.out}"${p === page ? ' aria-current="page"' : ""}>${p.nav}</a>`).join("\n")}
      </nav>
    </aside>

    <main id="${mainId}"${caseStudy ? "" : ' class="guide"'} tabindex="-1">
      <article>
${article}
      </article>
      <footer class="article-footer"><a href="#${mainId}">Back to top</a></footer>
    </main>
  </div>
  <footer class="site-footer site-width">
    <div class="footer-row">
      <p class="footer-credit"><strong>Leitmotif</strong> is an open-source code sonification tool that turns source code into music in your browser.</p>
      <div class="footer-actions">
        <a class="footer-action" href="../../index.html" title="Try the Leitmotif demo.">Demo</a>
        <button class="footer-action" id="sharePage" type="button" title="Share a link to this page.">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2"/>
          </svg>
          Share
        </button>
        <a class="footer-action" href="${REPO}" target="_blank" rel="noopener noreferrer" title="View Leitmotif on GitHub (opens in a new tab).">
          GitHub
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M13 5h6v6m0-6-9 9m0-8H5v13h13v-5"/>
          </svg>
        </a>
        <a class="footer-action" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer" title="Bogdan Kharchenko on LinkedIn (opens in a new tab).">
          LinkedIn
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M13 5h6v6m0-6-9 9m0-8H5v13h13v-5"/>
          </svg>
        </a>
      </div>
    </div>
    <p class="share-status" id="shareStatus" role="status"></p>
  </footer>
</body>
</html>
`;
}

/* ---------- main ---------- */
// The app page has no Markdown source, so its sitemap entry carries no date.
function sitemapXml(pages){
  const entry = (loc, lastmod) => ["  <url>", `    <loc>${loc}</loc>`, ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []), "  </url>"];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entry(SITE),
    ...pages.flatMap((p) => entry(SITE + OUT_DIR + "/" + (p.out === "index.html" ? "" : p.out), p.meta.modified)),
    "</urlset>",
    "",
  ].join("\n");
}

const check = process.argv.includes("--check");
const pages = PAGES.map(parse);
const outputs = [
  ...pages.map((page) => [`${OUT_DIR}/${page.out}`, pageHtml(page, pages)]),
  ["sitemap.xml", sitemapXml(pages)],
];
const stale = [];
for (const [name, content] of outputs) {
  const file = resolve(root, name);
  let current = null;
  try { current = readFileSync(file, "utf8").replace(/\r\n/g, "\n"); } catch {}
  if (current === content) continue;
  if (check) stale.push(name);
  else { writeFileSync(file, content); console.log(`wrote ${name}`); }
}
if (stale.length) {
  console.error("Out of date; run node tools/build-docs.mjs:\n  " + stale.join("\n  "));
  process.exit(1);
}
if (check) console.log("Docs are up to date.");
