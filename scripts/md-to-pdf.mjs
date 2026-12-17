#!/usr/bin/env node
/**
 * Renders a training markdown document to PDF with Playwright's Chromium.
 *
 *   node scripts/md-to-pdf.mjs --in docs/training/DAY1-TESTING-AND-PLAYWRIGHT.md \
 *     --out docs/training/Day1-Testing-and-Playwright.pdf \
 *     --title "Testing Basics & Playwright" --subtitle "Day 1 — Junior Tester Training"
 *
 * Supports the subset of markdown the training docs use: h1-h4, paragraphs,
 * bullet and numbered lists, tables, fenced code, blockquotes and rules.
 * Page breaks never split a heading from its body, a code block or a table.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const ROOT = process.cwd();

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index !== -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const SRC = path.resolve(ROOT, arg("in", "docs/training/DAY1-TESTING-AND-PLAYWRIGHT.md"));
const OUT_PDF = path.resolve(ROOT, arg("out", "docs/training/Day1-Testing-and-Playwright.pdf"));
const TITLE = arg("title", "Testing Basics & Playwright");
const SUBTITLE = arg("subtitle", "Junior Tester Training");
const BRAND = arg("brand", "DVS / ADMIEZO — Playwright Framework");
const META = arg("meta", "3 hours taught · Tasks for the rest of the day");
const BOX = arg(
  "box",
  "Teach one section, then demo it live on the Marks Portal. Every junior submits the tasks at the end of the day with evidence attached.",
);

if (!fs.existsSync(SRC)) {
  console.error(`Missing source: ${SRC}`);
  process.exit(1);
}

const markdown = fs.readFileSync(SRC, "utf-8");

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(value) {
  return esc(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function splitRow(line) {
  return line
    .split("|")
    .map((cell) => cell.trim())
    .filter((cell, position, all) => !(cell === "" && (position === 0 || position === all.length - 1)));
}

function toHtml(source) {
  const lines = source.split(/\r?\n/);
  const out = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (line.trimStart().startsWith("```")) {
      const language = line.trim().slice(3).trim();
      const body = [];
      index += 1;
      while (index < lines.length && !lines[index].trimStart().startsWith("```")) {
        body.push(lines[index]);
        index += 1;
      }
      index += 1;
      out.push(
        `<pre class="code"${language ? ` data-lang="${esc(language)}"` : ""}><code>${esc(
          body.join("\n"),
        )}</code></pre>`,
      );
      continue;
    }

    if (/^---+\s*$/.test(line)) {
      out.push('<hr class="rule">');
      index += 1;
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }

    if (line.includes("|") && index + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1])) {
      const headerCells = splitRow(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes("|")) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      out.push(
        `<table class="grid"><thead><tr>${headerCells
          .map((cell) => `<th>${inline(cell)}</th>`)
          .join("")}</tr></thead><tbody>${rows
          .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`,
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      out.push(`<ul>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }
      out.push(`<ol>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ol>`);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const body = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        body.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      out.push(`<blockquote>${inline(body.join(" "))}</blockquote>`);
      continue;
    }

    if (line.trim() === "") {
      index += 1;
      continue;
    }

    const paragraph = [];
    while (
      index < lines.length &&
      lines[index].trim() !== "" &&
      !/^(#{1,4})\s/.test(lines[index]) &&
      !/^\s*[-*]\s+/.test(lines[index]) &&
      !/^\s*\d+\.\s+/.test(lines[index]) &&
      !lines[index].trimStart().startsWith("```") &&
      !/^---+\s*$/.test(lines[index])
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    out.push(`<p>${inline(paragraph.join(" "))}</p>`);
  }

  return out.join("\n");
}

function roman(index) {
  const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  return numerals[index - 1] ?? String(index);
}

// Kick-off page: number the h1 sections so the printed copy has a contents page.
const htmlBody = toHtml(markdown);
let sectionNumber = 0;
const numberedBody = htmlBody.replace(/<h1>(.*?)<\/h1>/g, (_, title) => {
  sectionNumber += 1;
  return `<h1><span class="section-no">${roman(sectionNumber)}</span>${title}</h1>`;
});

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(TITLE)}</title>
<style>
  @page { size: A4; margin: 16mm 14mm 18mm 14mm; }
  :root { --ink:#1b1f24; --muted:#5d6b7a; --line:#dfe4e9; --accent:#1f5fbf; }

  * { box-sizing: border-box; }
  body {
    font: 11pt/1.55 "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: var(--ink);
    margin: 0;
  }

  h2, h3 { break-after: avoid; page-break-after: avoid; }
  pre, table, blockquote { break-inside: avoid; page-break-inside: avoid; }
  ul, ol { break-inside: auto; }
  p { orphans: 3; widows: 3; }

  h1 {
    font-size: 20pt;
    margin: 0 0 8pt;
    padding-bottom: 8pt;
    border-bottom: 2.5pt solid var(--accent);
    break-before: page;
    page-break-before: always;
    display: flex;
    align-items: baseline;
    gap: 10pt;
  }
  h1:first-of-type { break-before: avoid; page-break-before: avoid; }

  .section-no {
    flex: 0 0 auto;
    font-size: 12pt;
    color: var(--accent);
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  h2 {
    font-size: 13pt;
    margin: 16pt 0 6pt;
    padding: 6pt 10pt;
    background: #f1f5fa;
    border-left: 3.5pt solid var(--accent);
    border-radius: 3pt;
  }

  h3 { font-size: 11.5pt; margin: 12pt 0 4pt; color: #2c3a48; }
  h4 { font-size: 10.5pt; margin: 10pt 0 3pt; color: #2c3a48; }
  p { margin: 0 0 7pt; }

  code {
    font-family: "Cascadia Mono", Consolas, monospace;
    font-size: 9.5pt;
    background: #eef2f6;
    padding: 1pt 3pt;
    border-radius: 2.5pt;
    color: #0f3d75;
    word-break: break-word;
  }

  pre.code {
    background: #0d1117;
    color: #e6edf3;
    padding: 9pt 11pt;
    border-radius: 4pt;
    margin: 6pt 0 9pt;
    overflow: visible;
    white-space: pre-wrap;
    word-break: break-word;
  }
  pre.code code {
    background: none;
    color: inherit;
    padding: 0;
    font-size: 9pt;
    line-height: 1.45;
  }

  ul, ol { margin: 0 0 8pt; padding-left: 18pt; }
  li { margin-bottom: 3pt; }

  table.grid {
    width: 100%;
    border-collapse: collapse;
    margin: 6pt 0 10pt;
    font-size: 9.5pt;
  }
  table.grid th {
    background: #eef2f5;
    text-align: left;
    padding: 5pt 7pt;
    border: 0.5pt solid var(--line);
    font-size: 9pt;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--muted);
  }
  table.grid td {
    padding: 5pt 7pt;
    border: 0.5pt solid var(--line);
    vertical-align: top;
  }

  hr.rule { border: 0; border-top: 0.5pt solid var(--line); margin: 12pt 0; }

  blockquote {
    margin: 8pt 0 10pt;
    padding: 9pt 13pt;
    background: #f7faf7;
    border-left: 3.5pt solid #15803d;
    border-radius: 3pt;
    font-style: italic;
    color: #1d3b2a;
  }

  strong { font-weight: 600; }

  .cover { text-align: center; padding: 34mm 0 0; }
  .cover h1.cover-title {
    font-size: 28pt;
    margin: 0 0 8pt;
    border: 0;
    padding: 0;
    break-before: avoid;
    page-break-before: avoid;
    display: block;
  }
  .cover .subtitle { color: var(--muted); font-size: 13pt; margin: 0 0 4pt; }
  .cover .meta { margin-top: 12mm; font-size: 10.5pt; color: var(--muted); }
  .cover .box {
    margin: 12mm auto 0;
    max-width: 125mm;
    border: 1pt solid var(--line);
    border-radius: 5pt;
    padding: 10pt 14pt;
    text-align: left;
    font-size: 10pt;
    background: #fafbfc;
  }
  .cover .box p { margin: 0; }
</style></head><body>

<div class="cover">
  <h1 class="cover-title">${esc(TITLE)}</h1>
  <p class="subtitle">${esc(SUBTITLE)}</p>
  <div class="box">
    <p><strong>How to use this document</strong></p>
    <p style="margin-top:6pt">${esc(BOX)}</p>
  </div>
  <div class="meta">
    <p>${esc(META)}</p>
    <p>${esc(BRAND)}</p>
  </div>
</div>

${numberedBody}
</body></html>`;

const previewPath = path.join(path.dirname(OUT_PDF), ".preview.html");
fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
fs.writeFileSync(previewPath, html);

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: OUT_PDF,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="font-size:7pt;color:#9aa6b2;width:100%;padding:0 14mm;font-family:Segoe UI,Arial,sans-serif">${esc(
      TITLE,
    )}</div>`,
    footerTemplate: `<div style="font-size:7pt;color:#9aa6b2;width:100%;padding:0 14mm;display:flex;justify-content:space-between;font-family:Segoe UI,Arial,sans-serif"><span>${esc(
      BRAND,
    )}</span><span class="pageNumber"></span>/<span class="totalPages"></span></div>`,
    margin: { top: "16mm", bottom: "18mm", left: "14mm", right: "14mm" },
  });
} finally {
  await browser.close();
}

fs.rmSync(previewPath, { force: true });

const size = fs.statSync(OUT_PDF).size;
console.log(`PDF written: ${path.relative(ROOT, OUT_PDF)}`);
console.log(`  size: ${(size / 1024).toFixed(1)} KB`);
