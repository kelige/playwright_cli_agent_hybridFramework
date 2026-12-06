#!/usr/bin/env node
/**
 * Builds one sign-off page that links every report a run produces.
 *
 *   node scripts/report-index.mjs
 *
 * Why: a run writes five separate reports into different folders, and a reviewer
 * otherwise has to know which Jenkins tab or folder to open. This page states what
 * the run concluded and links each artefact, so a tester can sign off from one
 * screen. It reads the machine-readable JSON rather than re-deriving counts, so it
 * can never disagree with the reports it links.
 *
 * Output: docs/reports/index.html
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REPORTS = path.join(ROOT, "docs", "reports");
const OUT = path.join(REPORTS, "index.html");

/** Reads a JSON file, or null when it is absent or unreadable. */
function readJson(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, "utf-8"));
  } catch {
    return null;
  }
}

/** True when a path exists, so a link is never shown for a missing report. */
const has = (file) => fs.existsSync(path.join(ROOT, file));

/** Size in KB, or a dash when the file is absent. */
function size(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) return "—";
  return `${Math.round(fs.statSync(full).size / 1024)} KB`;
}

const results = readJson("docs/reports/test-results.json");
const workflow = readJson("docs/reports/testcases-summary.json");
const coverage = readJson("docs/reports/testcase-coverage.json");
const perf = readJson("docs/reports/performance.json");

const totals = results?.totals ?? { total: 0, passed: 0, failed: 0, skipped: 0 };
const passRate =
  totals.total > 0 ? ((totals.passed / totals.total) * 100).toFixed(1) : "0.0";
const failed = Number(totals.failed ?? 0);
const verdict =
  totals.total === 0
    ? { text: "NO TESTS RAN", colour: "#b45309", note: "The suite matched nothing, or aborted before any case executed." }
    : failed > 0
      ? { text: "FAILED", colour: "#b91c1c", note: `${failed} test${failed === 1 ? "" : "s"} failed. These must be triaged before sign-off.` }
      : { text: "PASSED", colour: "#15803d", note: "Every executed test passed." };

const allureFiles = fs.existsSync(path.join(ROOT, "allure-results"))
  ? fs.readdirSync(path.join(ROOT, "allure-results")).filter((f) => f.endsWith("-result.json")).length
  : 0;

/**
 * One linked report.
 * @param title - What the report is
 * @param file - Path relative to the project root
 * @param purpose - When a reviewer should open it
 */
const row = (title, file, purpose) =>
  has(file)
    ? `<tr><td><a href="${path.relative(REPORTS, path.join(ROOT, file)).replace(/\\/g, "/")}">${title}</a></td><td class="why">${purpose}</td><td class="num">${size(file)}</td></tr>`
    : `<tr class="missing"><td>${title}</td><td class="why">${purpose}</td><td class="num">not produced</td></tr>`;

const allureRow = has("allure-report/index.html")
  ? row("Allure report", "allure-report/index.html", "Trend, suites, step detail and attachments")
  : `<tr class="missing"><td>Allure report</td><td class="why">Trend, suites, step detail and attachments</td><td class="num">${allureFiles} raw result file(s)</td></tr>`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Test report — ${verdict.text}</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;background:#f4f7fa;color:#16202e;font:15px/1.55 "Segoe UI",system-ui,sans-serif}
  .wrap{max-width:940px;margin:0 auto;padding:36px 22px 70px}
  h1{font-size:26px;margin:0 0 4px;letter-spacing:-.01em}
  .sub{color:#64748b;font-size:13px;margin-bottom:24px}
  .verdict{background:#fff;border:1px solid #e2e8f0;border-left:6px solid ${verdict.colour};border-radius:12px;padding:20px 24px;margin-bottom:22px}
  .verdict h2{margin:0;font-size:30px;color:${verdict.colour};letter-spacing:-.02em}
  .verdict p{margin:8px 0 0;color:#475569;font-size:14px}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:24px}
  .card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px}
  .card span{display:block;font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#64748b}
  .card strong{display:block;margin-top:6px;font-size:24px;font-variant-numeric:tabular-nums}
  .card strong.bad{color:#b91c1c}.card strong.good{color:#15803d}
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden}
  th,td{padding:12px 16px;border-bottom:1px solid #eef2f6;text-align:left;font-size:14px;vertical-align:top}
  th{background:#f8fafc;font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#64748b}
  tr:last-child td{border-bottom:0}
  td a{color:#1f6feb;font-weight:600;text-decoration:none}
  td a:hover{text-decoration:underline}
  td.why{color:#64748b;font-size:13px}
  td.num{text-align:right;color:#475569;font-variant-numeric:tabular-nums;white-space:nowrap}
  tr.missing td{color:#94a3b8}
  h3{margin:30px 0 10px;font-size:15px;letter-spacing:.02em;color:#0f2a44;text-transform:uppercase}
  .note{margin-top:22px;font-size:12.5px;color:#64748b;line-height:1.7}
</style></head><body><div class="wrap">
  <h1>Test report</h1>
  <div class="sub">${results?.generatedAt ? new Date(results.generatedAt).toLocaleString() : new Date().toLocaleString()} · one sign-off page for every report this run produced</div>

  <div class="verdict">
    <h2>${verdict.text}</h2>
    <p>${verdict.note}</p>
  </div>

  <div class="cards">
    <div class="card"><span>Total</span><strong>${totals.total}</strong></div>
    <div class="card"><span>Passed</span><strong class="good">${totals.passed}</strong></div>
    <div class="card"><span>Failed</span><strong class="${failed ? "bad" : "good"}">${failed}</strong></div>
    <div class="card"><span>Skipped</span><strong>${totals.skipped}</strong></div>
    <div class="card"><span>Pass rate</span><strong>${passRate}%</strong></div>
  </div>

  <h3>Reports</h3>
  <table>
    <thead><tr><th>Report</th><th>Open it when you need</th><th class="num">Size</th></tr></thead>
    <tbody>
      ${row("Playwright HTML report", "reports/index.html", "Failure detail, traces, screenshots and video")}
      ${row("JUnit XML", "reports/results.xml", "The build gate and test-trend data")}
      ${row("Case results (HTML)", "docs/reports/test-results.html", "One row per case with the exact failure reason")}
      ${row("Case results (JSON)", "docs/reports/test-results.json", "Machine-readable counts for another tool")}
      ${row("Custom dashboard", "custom-report/index.html", "Presentation view with charts and history")}
      ${allureRow}
      ${row("Workflow milestones", "docs/reports/workflow-summary.html", "Business step checklist for the end-to-end run")}
      ${row("Coverage", "docs/reports/testcase-coverage.md", "Documented cases versus executable coverage")}
      ${row("Pending cases", "docs/reports/testcase-pending.csv", "The automation backlog")}
      ${row("Performance", "docs/reports/performance.md", "p50/p95/p99 against budget")}
      ${row("AI triage", "docs/reports/ai-triage.md", "A first reading of each failure")}
      ${row("Defects", "docs/BUG_DVS.md", "Every recorded defect with its evidence")}
    </tbody>
  </table>

  <div class="note">
    ${coverage?.grand ? `Coverage: ${coverage.grand.allCovered} of ${coverage.grand.allDocumented} documented cases have an executable check (${coverage.grand.allCoveragePercent}%).<br>` : ""}
    ${workflow?.tests ? `Role suites: ${workflow.tests.passed} passed, ${workflow.tests.failed} failed, ${workflow.tests.skipped} skipped.<br>` : ""}
    ${perf?.p95 ? `Performance: p95 ${perf.p95} ms, p99 ${perf.p99} ms, errors ${perf.errorRate}%.<br>` : ""}
    A report shown as "not produced" was not written by this run, so it is not linked rather than linked and broken.
  </div>
</div></body></html>
`;

fs.mkdirSync(REPORTS, { recursive: true });
fs.writeFileSync(OUT, html, "utf-8");
console.log(`✔ Report index written: ${path.relative(ROOT, OUT)} (${Math.round(html.length / 1024)} KB)`);
