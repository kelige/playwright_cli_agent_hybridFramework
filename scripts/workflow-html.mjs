#!/usr/bin/env node
/**
 * Renders the plain-English workflow guide to a standalone HTML page.
 *
 *   node scripts/workflow-html.mjs
 *
 * Input : docs/WORKFLOW_IN_PLAIN_ENGLISH.md
 * Output: docs/Workflow-In-Plain-English.html
 *
 * One self-contained file: styles are inline and nothing is fetched, so it opens
 * straight from disk or can be emailed as an attachment. Print styles are
 * included, so Ctrl+P produces the same A4 layout as the PDF.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "docs", "WORKFLOW_IN_PLAIN_ENGLISH.md");
const OUT = path.join(ROOT, "docs", "Workflow-In-Plain-English.html");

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

/**
 * Converts the guide's small markdown subset to HTML.
 *
 * The source's own title and subtitle are dropped, because the page masthead
 * already carries them. Everything else is grouped into one card per h2, with the
 * h3 headings and their paragraphs as steps inside it.
 */
function toHtml(source) {
  const lines = source.split(/\r?\n/);
  const cards = [];
  let current = null;
  let intro = [];
  let paragraph = [];
  let listItems = [];
  let seenTitle = false;

  const target = () => (current ? current.body : intro);

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    target().push(`<p>${inline(paragraph.join(" "))}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    target().push(`<ul>${listItems.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
    listItems = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (line.trim() === "") {
      flushParagraph();
      flushList();
      continue;
    }
    if (line.trim() === "---") {
      flushParagraph();
      flushList();
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      flushParagraph();
      listItems.push(line.replace(/^\s*[-*]\s+/, "").trim());
      continue;
    }
    flushList();

    // Drop the source title and its subtitle; the masthead supplies both.
    if (line.startsWith("# ") && !seenTitle) {
      flushParagraph();
      seenTitle = true;
      continue;
    }
    if (line.startsWith("### ") && seenTitle && cards.length === 0 && !intro.length) {
      continue;
    }

    if (line.startsWith("### ")) {
      flushParagraph();
      target().push(`<h3>${inline(line.slice(4))}</h3>`);
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      current = { heading: inline(line.slice(3)), body: [] };
      cards.push(current);
      continue;
    }
    if (line.startsWith("# ")) {
      flushParagraph();
      continue;
    }
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();

  const introBlock =
    intro.length > 0 ? `<section class="card intro"><div class="lead">${intro.join("\n")}</div></section>` : "";
  const cardBlocks = cards
    .map((card) => `<section class="card"><h2>${card.heading}</h2>\n${card.body.join("\n")}\n</section>`)
    .join("\n");

  return [introBlock, cardBlocks].filter(Boolean).join("\n");
}

const body = toHtml(markdown);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>One Complete Workflow — Plain English Guide</title>
<style>
  :root {
    --ink: #1b2430;
    --ink-soft: #4a5a6b;
    --navy: #0f2a44;
    --navy-soft: #14405f;
    --line: #dde5ee;
    --paper: #ffffff;
    --wash: #f5f8fb;
    --accent: #1f6feb;
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    background: var(--wash);
    color: var(--ink);
    font-family: Georgia, Cambria, "Times New Roman", serif;
    font-size: 17px;
    line-height: 1.68;
  }
  .shell {
    max-width: 820px;
    margin: 0 auto;
    padding: 56px 28px 90px;
  }
  header.masthead {
    background: linear-gradient(150deg, #0f2a44 0%, #173f63 55%, #1d5177 100%);
    color: #fff;
    border-radius: 18px;
    padding: 40px 38px 34px;
    margin-bottom: 34px;
    box-shadow: 0 18px 40px rgba(15, 42, 68, .18);
  }
  header.masthead .eyebrow {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 11.5px;
    letter-spacing: .14em;
    text-transform: uppercase;
    color: #9dc4e4;
    margin: 0 0 12px;
  }
  header.masthead h1 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 40px;
    line-height: 1.14;
    letter-spacing: -.02em;
    margin: 0 0 10px;
    color: #fff;
  }
  header.masthead p {
    margin: 0;
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 15.5px;
    color: #c8dcee;
    line-height: 1.6;
  }

  section.card {
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 30px 34px 12px;
    margin-bottom: 22px;
    box-shadow: 0 1px 2px rgba(16, 40, 62, .04);
  }
  h2 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 22px;
    line-height: 1.3;
    letter-spacing: -.01em;
    color: var(--navy);
    margin: 0 0 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid var(--line);
  }
  h3 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 16.5px;
    color: var(--navy-soft);
    margin: 26px 0 8px;
    display: flex;
    gap: 10px;
    align-items: baseline;
  }
  p { margin: 0 0 13px; }
  strong { color: var(--navy); font-weight: 700; }
  em { color: var(--ink-soft); font-style: italic; }
  ul { margin: 0 0 14px; padding-left: 22px; }
  li { margin: 0 0 8px; }
  hr.rule { border: 0; border-top: 1px solid var(--line); margin: 0 0 22px; }

  /* Standfirst paragraphs that sit immediately after the title. */
  .shell > p, section.card > p:first-of-type { }
  section.card > p:first-of-type {
    font-size: 17.5px;
    color: var(--ink-soft);
  }

  footer.colophon {
    margin-top: 30px;
    padding-top: 18px;
    border-top: 1px solid var(--line);
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 12.5px;
    color: #7c8b9b;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  @media (max-width: 620px) {
    .shell { padding: 24px 16px 60px; }
    header.masthead { padding: 26px 22px; border-radius: 14px; }
    header.masthead h1 { font-size: 28px; }
    section.card { padding: 22px 20px 6px; border-radius: 12px; }
    h2 { font-size: 19px; }
  }

  @page { size: A4; margin: 18mm 16mm 20mm 16mm; }

  @media print {
    body { background: #fff; font-size: 11pt; line-height: 1.6; }
    .shell { max-width: none; padding: 0; }
    header.masthead {
      background: none;
      color: var(--ink);
      box-shadow: none;
      border: 0;
      border-bottom: 2px solid var(--navy);
      border-radius: 0;
      padding: 0 0 14px;
      margin-bottom: 18px;
    }
    header.masthead .eyebrow { color: #5b7288; }
    header.masthead h1 { color: var(--navy); font-size: 24pt; }
    header.masthead p { color: #44576a; font-size: 11pt; }
    section.card {
      border: 0;
      box-shadow: none;
      padding: 0;
      margin: 0 0 16px;
      break-inside: auto;
    }
    h2 { break-after: avoid; page-break-after: avoid; font-size: 15pt; }
    h3 { break-after: avoid; page-break-after: avoid; font-size: 12.5pt; }
    p, li { orphans: 3; widows: 3; }
    footer.colophon { display: none; }
  }
</style>
</head>
<body>
<div class="shell">
  <header class="masthead">
    <p class="eyebrow">Workflow Guide</p>
    <h1>One Complete Workflow</h1>
    <p>How a university is created and evaluated, and how the Administrator finally receives the results — explained in plain English.</p>
  </header>

  <div id="content">
${body}
  </div>

  <footer class="colophon">
    <span>One Complete Workflow — plain English guide</span>
    <span>Generated from docs/WORKFLOW_IN_PLAIN_ENGLISH.md</span>
  </footer>
</div>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html, "utf-8");
console.log(`✔ HTML written: ${path.relative(ROOT, OUT)} (${Math.round(html.length / 1024)} KB)`);
