#!/usr/bin/env node
/**
 * Renders the plain-English workflow guide to PDF.
 *
 *   node scripts/workflow-pdf.mjs
 *
 * Input : docs/WORKFLOW_IN_PLAIN_ENGLISH.md
 * Output: docs/Workflow-In-Plain-English.pdf
 *
 * Uses Playwright's own Chromium, like the interview guide, so the PDF needs no
 * extra dependency. The page is styled for printing: generous margins, a readable
 * serif body, and headings that never split from their following paragraph.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "docs", "WORKFLOW_IN_PLAIN_ENGLISH.md");
const OUT = path.join(ROOT, "docs", "Workflow-In-Plain-English.pdf");

if (!fs.existsSync(SRC)) {
  console.error(`Missing source: ${SRC}`);
  process.exit(1);
}

const markdown = fs.readFileSync(SRC, "utf-8");

/** Escapes HTML so symbols in the text survive. */
function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Inline formatting: **bold** and *italic*. */
function inline(value) {
  return esc(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

/** Converts the guide's small markdown subset to HTML. */
function toHtml(source) {
  const lines = source.split(/\r?\n/);
  const out = [];
  let paragraph = [];

  const flush = () => {
    if (paragraph.length === 0) return;
    out.push(`<p>${inline(paragraph.join(" "))}</p>`);
    paragraph = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (line.trim() === "") {
      flush();
      continue;
    }
    if (line.trim() === "---") {
      flush();
      out.push('<hr class="rule">');
      continue;
    }
    if (line.startsWith("### ")) {
      flush();
      out.push(`<h3>${inline(line.slice(4))}</h3>`);
      continue;
    }
    if (line.startsWith("## ")) {
      flush();
      out.push(`<h2>${inline(line.slice(3))}</h2>`);
      continue;
    }
    if (line.startsWith("# ")) {
      flush();
      out.push(`<h1>${inline(line.slice(2))}</h1>`);
      continue;
    }
    paragraph.push(line.trim());
  }
  flush();
  return out.join("\n");
}

const body = toHtml(markdown);

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>One Complete Workflow</title>
<style>
  @page { size: A4; margin: 20mm 18mm 22mm 18mm; }
  html { -webkit-print-color-adjust: exact; }
  body {
    margin: 0;
    font-family: "Georgia", "Cambria", serif;
    font-size: 11.5pt;
    line-height: 1.62;
    color: #1b2430;
  }
  h1 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 25pt;
    line-height: 1.2;
    margin: 0 0 4px;
    color: #0f2a44;
    letter-spacing: -0.01em;
  }
  h1 + p {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 11pt;
    color: #5a6b7d;
    margin: 0 0 6px;
  }
  h2 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 15pt;
    color: #0f2a44;
    margin: 26px 0 10px;
    padding-bottom: 6px;
    border-bottom: 1.5px solid #d7e0ea;
    page-break-after: avoid;
    break-after: avoid;
  }
  h3 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 12.5pt;
    color: #14405f;
    margin: 18px 0 6px;
    page-break-after: avoid;
    break-after: avoid;
  }
  p {
    margin: 0 0 10px;
    text-align: left;
    orphans: 3;
    widows: 3;
  }
  strong { color: #0f2a44; }
  em { color: #2d3f52; }
  hr.rule {
    border: 0;
    border-top: 1px solid #e2e8ef;
    margin: 20px 0;
  }
  h2:first-of-type { margin-top: 22px; }
</style></head>
<body>
${body}
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
await page.emulateMedia({ media: "print" });

await page.pdf({
  path: OUT,
  format: "A4",
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: `<div style="font-size:8px;color:#9aa9b8;width:100%;padding:0 18mm;font-family:Arial,sans-serif">One Complete Workflow</div>`,
  footerTemplate: `<div style="font-size:8px;color:#9aa9b8;width:100%;padding:0 18mm;font-family:Arial,sans-serif;text-align:right">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`,
  margin: { top: "20mm", bottom: "22mm", left: "18mm", right: "18mm" },
});

await browser.close();

const size = fs.statSync(OUT).size;
console.log(`✔ PDF written: ${path.relative(ROOT, OUT)} (${Math.round(size / 1024)} KB)`);
