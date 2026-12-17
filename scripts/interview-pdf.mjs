#!/usr/bin/env node
/**
 * Renders the interview guide to PDF using Playwright's own Chromium.
 *
 *   node scripts/interview-pdf.mjs
 *
 * Input : docs/interview/PLAYWRIGHT-INTERVIEW-GUIDE.md
 * Output: docs/interview/Playwright-Interview-Guide.pdf
 *
 * Why a custom renderer instead of a markdown library: the PDF has to survive
 * printing and double-sided reading, so it needs page breaks that never split a
 * question from its answer, and code blocks that wrap instead of clipping. A
 * general library treats a code block as one long line and clips it.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "docs", "interview", "PLAYWRIGHT-INTERVIEW-GUIDE.md");
const OUT_PDF = path.join(ROOT, "docs", "interview", "Playwright-Interview-Guide.pdf");

if (!fs.existsSync(SRC)) {
  console.error(`Missing source: ${SRC}`);
  process.exit(1);
}

const markdown = fs.readFileSync(SRC, "utf-8");

/** Escapes HTML so code samples and angle brackets survive. */
function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Inline formatting: `code`, **bold**. Applied after escaping. */
function inline(value) {
  return esc(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

/**
 * Converts the guide's markdown subset to HTML.
 *
 * Supported: h1/h2/h3, paragraphs, bullet and numbered lists, tables, fenced
 * code blocks, horizontal rules. That is everything the guide uses — a full
 * markdown implementation would add risk for no benefit.
 */
function toHtml(source) {
  const lines = source.split(/\r?\n/);
  const out = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      const language = line.trim().slice(3).trim();
      const body = [];
      index += 1;
      while (index < lines.length && !lines[index].trimStart().startsWith("```")) {
        body.push(lines[index]);
        index += 1;
      }
      index += 1; // closing fence
      out.push(
        `<pre class="code"${language ? ` data-lang="${esc(language)}"` : ""}><code>${esc(
          body.join("\n"),
        )}</code></pre>`,
      );
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line)) {
      out.push('<hr class="rule">');
      index += 1;
      continue;
    }

    // Headings
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }

    // Table: a header row followed by a separator row
    if (line.includes("|") && index + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1])) {
      const headerCells = line
        .split("|")
        .map((cell) => cell.trim())
        .filter((cell, position, all) => !(cell === "" && (position === 0 || position === all.length - 1)));
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes("|")) {
        const cells = lines[index]
          .split("|")
          .map((cell) => cell.trim())
          .filter((cell, position, all) => !(cell === "" && (position === 0 || position === all.length - 1)));
        rows.push(cells);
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

    // Bullet list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      out.push(`<ul>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    // Numbered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }
      out.push(`<ol>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ol>`);
      continue;
    }

    // Blockquote: a quoted closing statement or a line to say out loud.
    if (/^>\s?/.test(line)) {
      const body = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        body.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      out.push(`<blockquote>${inline(body.join(" "))}</blockquote>`);
      continue;
    }

    // Blank line
    if (line.trim() === "") {
      index += 1;
      continue;
    }

    // Paragraph: collect until a blank line or a structural marker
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

const body = toHtml(markdown);

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Playwright Interview Guide</title>
<style>
  @page { size: A4; margin: 16mm 14mm 18mm 14mm; }

  :root { --ink:#1b1f24; --muted:#5d6b7a; --line:#dfe4e9; --accent:#1f5fbf; }

  * { box-sizing: border-box; }

  body {
    font: 11pt/1.55 "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: var(--ink);
    margin: 0;
  }

  /* A question must never be split from its answer across a page break. */
  h2 { break-after: avoid; page-break-after: avoid; }
  h3 { break-after: avoid; page-break-after: avoid; }
  pre, table, ul, ol { break-inside: avoid; page-break-inside: avoid; }
  p { orphans: 3; widows: 3; }

  h1 {
    font-size: 20pt;
    margin: 0 0 6pt;
    padding-bottom: 8pt;
    border-bottom: 2.5pt solid var(--accent);
    break-before: page;
    page-break-before: always;
  }
  h1:first-of-type { break-before: avoid; page-break-before: avoid; }

  h2 {
    font-size: 13pt;
    margin: 16pt 0 6pt;
    padding: 6pt 10pt;
    background: #f1f5fa;
    border-left: 3.5pt solid var(--accent);
    border-radius: 3pt;
  }

  h3 { font-size: 11.5pt; margin: 12pt 0 4pt; color: #2c3a48; }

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

  hr.rule {
    border: 0;
    border-top: 0.5pt solid var(--line);
    margin: 12pt 0;
  }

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

  /* Cover block, drawn above the first h1 */
  .cover {
    text-align: center;
    padding: 40mm 0 0;
  }
  .cover h1.cover-title {
    font-size: 30pt;
    margin: 0 0 8pt;
    border: 0;
    padding: 0;
    break-before: avoid;
    page-break-before: avoid;
  }
  .cover p { color: var(--muted); font-size: 12pt; margin: 0 0 4pt; }
  .cover .meta {
    margin-top: 14mm;
    font-size: 10.5pt;
    color: var(--muted);
  }
  .cover .box {
    margin: 12mm auto 0;
    max-width: 120mm;
    border: 1pt solid var(--line);
    border-radius: 5pt;
    padding: 10pt 14pt;
    text-align: left;
    font-size: 10pt;
    background: #fafbfc;
  }
</style></head><body>

<div class="cover">
  <h1 class="cover-title">Playwright &amp; Automation Framework</h1>
  <p>Interview Preparation Guide</p>
  <div class="box">
    <strong>How to use this guide</strong>
    <p style="margin-top:6pt">Read the question, cover the answer, say your version out loud, then compare. Every answer has a plain-language version and an everyday example — use the example when the interviewer looks unsure.</p>
  </div>
  <div class="meta">
    <p>46 questions · 5 sections</p>
    <p>Playwright basics · Your framework · Real scenarios · Questions to ask · Traps</p>
  </div>
</div>

${body}
</body></html>`;

const htmlPath = path.join(ROOT, "docs", "interview", ".preview.html");
fs.writeFileSync(htmlPath, html);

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
    headerTemplate: `<div style="font-size:7pt;color:#9aa6b2;width:100%;padding:0 14mm;font-family:Segoe UI,Arial,sans-serif">
      Playwright &amp; Automation Framework — Interview Guide</div>`,
    footerTemplate: `<div style="font-size:7pt;color:#9aa6b2;width:100%;padding:0 14mm;display:flex;justify-content:space-between;font-family:Segoe UI,Arial,sans-serif">
      <span>Keligevinayak</span><span class="pageNumber"></span>/<span class="totalPages"></span></div>`,
    margin: { top: "16mm", bottom: "18mm", left: "14mm", right: "14mm" },
  });
} finally {
  await browser.close();
}

fs.rmSync(htmlPath, { force: true });

const size = fs.statSync(OUT_PDF).size;
console.log(`PDF written: ${path.relative(ROOT, OUT_PDF)}`);
console.log(`  size: ${(size / 1024).toFixed(1)} KB`);
