#!/usr/bin/env node
/**
 * Emails the reviewed defect report after a complete test run.
 *
 *   node scripts/mail-bug-report.mjs
 *   node scripts/mail-bug-report.mjs --to=someone@example.com
 *   node scripts/mail-bug-report.mjs --dry-run
 *
 * What it sends, and why it is written this way:
 *
 *  - Only CONFIRMED application bugs go in the "bugs" section. A blocked
 *    network, a reused record returning a conflict, or a test that skipped a
 *    required step is listed separately under "not a bug", with the reason.
 *    Mixing those into the bug list wastes the reader's time and destroys
 *    trust in the suite.
 *  - Every bug gets a plain-English explanation written for a senior reader who
 *    does not know HTTP status codes or Playwright.
 *  - The mail never fails the build: with no SMTP host it writes the HTML to
 *    docs/reports/bug-report-mail.html and reports success.
 *
 * Transport order: explicit SMTP, then SENDMAIL_PATH (set by the Jenkins
 * mailer), then a dry run.
 */
import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const REPORT_DIR = path.join(ROOT, "docs", "reports");
const REVIEW_JSON = path.join(REPORT_DIR, "defect-review.json");
const COVERAGE_JSON = path.join(REPORT_DIR, "testcase-coverage.json");
const MAIL_HTML = path.join(REPORT_DIR, "bug-report-mail.html");

const args = process.argv.slice(2);
const toArg = args.find((a) => a.startsWith("--to="))?.split("=")[1];
const dryRun = args.includes("--dry-run");

/** Default recipient. Kept in code so the report always has a destination. */
const DEFAULT_TO = "keligevinayak869@gmail.com";

/** Recipients: --to, then the configured vars, then the default. */
function recipients() {
  const configured = [
    toArg,
    process.env.DVS_BUG_MAIL_TO,
    process.env.NOTIFY_TO,
    process.env.TEAM_LEAD_TO,
  ]
    .filter(Boolean)
    .flatMap((value) => String(value).split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  const unique = [...new Set(configured)];
  return unique.length > 0 ? unique : [DEFAULT_TO];
}

function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return fallback;
  }
}

const review = readJson(REVIEW_JSON);
if (!review) {
  console.error(
    `No defect review at ${REVIEW_JSON}. Run "node scripts/review-defects.mjs" first, ` +
      "so defects are verified before they are mailed.",
  );
  process.exit(1);
}

const coverage = readJson(COVERAGE_JSON, null);

const escape = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const bugs = review.defects.filter((d) => d.verdict === "app-bug");
const notBugs = review.defects.filter((d) => d.verdict === "test-issue");
const envIssues = review.defects.filter((d) => d.verdict === "environment");
const unproven = review.defects.filter((d) => d.verdict === "needs-verification");

const sevOrder = { S1: 0, S2: 1, S3: 2, S4: 3 };
bugs.sort((a, b) => (sevOrder[a.severity] ?? 9) - (sevOrder[b.severity] ?? 9));

const coverageLine = coverage
  ? `${coverage.grand.covered} of ${coverage.grand.total} documented test cases have an automated spec ` +
    `(${coverage.grand.coveragePercent}%). ${coverage.grand.pending} are still pending.`
  : "Coverage data was not available for this run.";

const severityLabel = { S1: "Critical", S2: "High", S3: "Medium", S4: "Low" };

// Evidence is what makes a bug report actionable. Read the review's evidence
// status so the mail can say, per bug, whether a screenshot and recording exist.
const EVIDENCE_ROOT = path.resolve(
  ROOT,
  process.env.PLAYWRIGHT_EVIDENCE_DIR?.trim() || path.join("test-results", "evidence"),
);

/**
 * Lists the visual evidence files for one case group.
 * @param {string} testCase
 * @returns {string[]}
 */
function evidenceFor(testCase) {
  const candidates = new Set([testCase]);
  for (const part of String(testCase).split("/")) candidates.add(part.trim());

  for (const candidate of candidates) {
    const slug = String(candidate).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
    const dir = path.join(EVIDENCE_ROOT, slug);
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((file) => fs.statSync(path.join(dir, file)).isFile());
    const visual = files.filter((file) => /\.(png|jpe?g|webm|mp4)$/i.test(file));
    if (visual.length > 0) return visual;
  }
  return [];
}

/** Renders one bug as a readable block. */
function bugBlock(bug) {
  const visual = evidenceFor(bug.testCase);
  const hasShot = visual.some((file) => /\.png$/i.test(file));
  const hasVideo = visual.some((file) => /\.(webm|mp4)$/i.test(file));
  const packagePath = `Bugs_evidence/CONFIRMED/${String(bug.testCase)
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")}/`;

  return `
  <tr>
    <td style="padding:12px 14px;border-top:1px solid #edf0f3;vertical-align:top;white-space:nowrap">
      <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${
        bug.severity === "S1" ? "#fde8e8" : bug.severity === "S2" ? "#fff4e5" : "#eef2f5"
      };color:${bug.severity === "S1" ? "#b91c1c" : bug.severity === "S2" ? "#a16207" : "#5d6b7a"};font-size:12px;font-weight:700">
        ${escape(severityLabel[bug.severity] ?? bug.severity)}
      </span>
    </td>
    <td style="padding:12px 14px;border-top:1px solid #edf0f3;vertical-align:top">
      <strong style="display:block;margin-bottom:4px">${escape(bug.title)}</strong>
      <span style="color:#3d4a57;font-size:14px;line-height:1.55">${escape(bug.plainEnglish)}</span>
      <div style="margin-top:8px;font-size:12px">
        ${
          hasShot || hasVideo
            ? `<span style="color:#15803d;font-weight:600">Evidence attached:</span>
               <span style="color:#5d6b7a">${[hasShot ? "screenshot" : "", hasVideo ? "recording" : ""]
                 .filter(Boolean)
                 .join(" + ")} &middot; <code>${escape(packagePath)}</code></span>`
            : `<span style="color:#b91c1c;font-weight:600">No visual evidence.</span>
               <span style="color:#5d6b7a">Do not file until a screenshot or recording exists.</span>`
        }
      </div>
      <div style="margin-top:6px;color:#8895a2;font-size:12px">
        ${escape(bug.role)} &middot; case ${escape(bug.testCase)} &middot; ${escape(bug.id)}
      </div>
    </td>
  </tr>`;
}

/** Renders a "not a bug" row, so the reader knows it was checked and dismissed. */
function dismissedBlock(entry, reason) {
  return `
  <tr>
    <td style="padding:10px 14px;border-top:1px solid #edf0f3;vertical-align:top">
      <strong>${escape(entry.title)}</strong>
      <div style="color:#5d6b7a;font-size:13px;margin-top:2px">${escape(reason)}</div>
    </td>
    <td style="padding:10px 14px;border-top:1px solid #edf0f3;vertical-align:top;color:#8895a2;font-size:12px;white-space:nowrap">
      ${escape(entry.id)}
    </td>
  </tr>`;
}

const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Test run — bug report</title></head>
<body style="margin:0;background:#f6f7f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1b1f24">
<div style="max-width:820px;margin:0 auto;padding:0 0 30px">

  <div style="background:#10161d;color:#fff;padding:26px 30px">
    <h1 style="margin:0 0 6px;font-size:21px;font-weight:700">Automation test run — findings</h1>
    <p style="margin:0;color:#9fb0c0;font-size:13px">${escape(new Date().toISOString())}</p>
  </div>

  <div style="padding:22px 30px 0">
    <p style="margin:0 0 14px;font-size:15px;line-height:1.6">
      <strong>${bugs.length}</strong> confirmed application ${
        bugs.length === 1 ? "bug" : "bugs"
      } were found. Every recorded failure was checked against its own evidence first, so
      network failures and test mistakes are listed separately at the bottom instead of being
      counted as product defects.
    </p>
    <p style="margin:0;color:#5d6b7a;font-size:13px;line-height:1.6">${escape(coverageLine)}</p>
  </div>

  <div style="padding:20px 30px 0">
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      ${[
        [bugs.length, "Confirmed bugs", "#b91c1c"],
        [notBugs.length, "Test problems", "#a16207"],
        [envIssues.length, "Environment", "#6b7280"],
        [unproven.length, "Need review", "#1f5fbf"],
      ]
        .map(
          ([count, label, colour]) => `<div style="background:#fff;border:1px solid #e2e6ea;border-radius:10px;padding:12px 18px;min-width:110px">
            <div style="font-size:24px;font-weight:700;color:${colour}">${count}</div>
            <div style="color:#5d6b7a;font-size:11px;text-transform:uppercase;letter-spacing:.04em">${label}</div>
          </div>`,
        )
        .join("")}
    </div>
  </div>

  <div style="padding:24px 30px 0">
    <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:#5d6b7a;margin:0 0 10px">
      Confirmed application bugs (${bugs.length})
    </h2>
    ${
      bugs.length === 0
        ? `<p style="margin:0;color:#5d6b7a">No confirmed application bugs in this run.</p>`
        : `<table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e6ea;border-radius:10px;overflow:hidden">
            <tbody>${bugs.map(bugBlock).join("")}</tbody>
          </table>`
    }
  </div>

  <div style="padding:26px 30px 0">
    <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:#5d6b7a;margin:0 0 10px">
      Checked and dismissed — not product bugs (${notBugs.length + envIssues.length})
    </h2>
    <p style="margin:0 0 10px;color:#5d6b7a;font-size:13px;line-height:1.6">
      Each of these was reported as a failure by the suite. It is listed here because the
      evidence shows a test or environment cause, not a product fault.
    </p>
    <table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e6ea;border-radius:10px;overflow:hidden">
      <tbody>
        ${notBugs.map((entry) => dismissedBlock(entry, entry.plainEnglish)).join("")}
        ${envIssues
          .map((entry) => dismissedBlock(entry, "The application was never reached — network or environment."))
          .join("")}
      </tbody>
    </table>
  </div>

  ${
    unproven.length > 0
      ? `<div style="padding:26px 30px 0">
          <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:#5d6b7a;margin:0 0 10px">
            Need a human to confirm (${unproven.length})
          </h2>
          <p style="margin:0 0 10px;color:#5d6b7a;font-size:13px;line-height:1.6">
            The captured evidence cannot confirm these alone. Each one needs the screen opened once
            before it is filed or closed.
          </p>
          <table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e6ea;border-radius:10px;overflow:hidden">
            <tbody>${unproven.map((entry) => dismissedBlock(entry, entry.plainEnglish)).join("")}</tbody>
          </table>
        </div>`
      : ""
  }

  <div style="padding:26px 30px 0;color:#8895a2;font-size:12px;line-height:1.7">
    Full detail: <code>docs/reports/defect-review.md</code> and
    <code>docs/BUG_DVS.md</code>.<br>
    This mail is generated by <code>scripts/mail-bug-report.mjs</code> from the reviewed defect data.
  </div>
</div>
</body>
</html>`;

fs.mkdirSync(REPORT_DIR, { recursive: true });
fs.writeFileSync(MAIL_HTML, html);

const subject =
  bugs.length > 0
    ? `Test run: ${bugs.length} confirmed bug${bugs.length === 1 ? "" : "s"} found` +
      (bugs.some((b) => b.severity === "S1") ? " (includes critical)" : "")
    : "Test run: no confirmed application bugs";

const plainText = [
  subject,
  "",
  coverageLine,
  "",
  `Confirmed application bugs: ${bugs.length}`,
  ...bugs.map((bug) => `  [${bug.severity}] ${bug.title}\n      ${bug.plainEnglish}`),
  "",
  `Checked and dismissed (not bugs): ${notBugs.length + envIssues.length}`,
  ...notBugs.map((entry) => `  - ${entry.title}`),
  ...envIssues.map((entry) => `  - ${entry.title} (environment)`),
  "",
  `Need review: ${unproven.length}`,
].join("\n");

const to = recipients();

async function send() {
  if (dryRun) return { sent: false, reason: "dry run requested" };

  const host = process.env.DVS_SMTP_HOST?.trim();
  if (host) {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.DVS_SMTP_PORT ?? 587),
      secure: process.env.DVS_SMTP_SECURE === "true",
      auth: process.env.DVS_SMTP_USER
        ? { user: process.env.DVS_SMTP_USER, pass: process.env.DVS_SMTP_PASS ?? "" }
        : undefined,
    });
    await transporter.sendMail({
      from: process.env.DVS_MAIL_FROM || "dvs-automation@example.invalid",
      to: to.join(","),
      subject,
      text: plainText,
      html,
    });
    return { sent: true, via: `SMTP ${host}` };
  }

  const sendmail = process.env.SENDMAIL_PATH?.trim();
  if (sendmail) {
    const message = [
      `To: ${to.join(",")}`,
      `Subject: ${subject}`,
      `From: ${process.env.DVS_MAIL_FROM || "dvs-automation@example.invalid"}`,
      "MIME-Version: 1.0",
      'Content-Type: text/html; charset="utf-8"',
      "",
      html,
    ].join("\r\n");
    const result = spawnSync(sendmail, ["-t"], { input: message });
    if (result.status !== 0) throw new Error(`sendmail exited ${result.status}`);
    return { sent: true, via: "sendmail" };
  }

  return { sent: false, reason: "no SMTP host or sendmail path configured" };
}

try {
  const outcome = await send();
  if (outcome.sent) {
    console.log(`Bug report emailed to ${to.join(", ")} via ${outcome.via}.`);
  } else {
    console.log(`Email not sent (${outcome.reason}).`);
    console.log(`The report was written to ${path.relative(ROOT, MAIL_HTML)}.`);
    console.log(`Intended recipients: ${to.join(", ")}`);
  }
  console.log(`\n${subject}`);
  console.log(`  confirmed bugs:   ${bugs.length}`);
  console.log(`  test problems:    ${notBugs.length}`);
  console.log(`  environment:      ${envIssues.length}`);
  console.log(`  need review:      ${unproven.length}`);
} catch (error) {
  // A mail failure must never fail the test build.
  console.error(`Mail could not be sent: ${error instanceof Error ? error.message : String(error)}`);
  console.error(`The report is still available at ${path.relative(ROOT, MAIL_HTML)}.`);
  process.exitCode = 0;
}
