#!/usr/bin/env node
/**
 * Emails the open defects found in a run, with their triage suggestions, to the people
 * who need them.
 *
 *   npm run notify:bugs
 *   npm run notify:bugs -- --to=qa@example.com --since=2h
 *
 * Reads docs/BUG_DVS.md (or DVS_DEFECT_FILE), pulls the defects recorded since a
 * cutoff, and sends one HTML mail. Each defect shows its severity, the failing
 * case, the actual problem, and the triage suggestion when one was captured.
 *
 * Transport (first match wins, so it works from a laptop, Docker or Jenkins):
 *   DVS_SMTP_HOST + DVS_SMTP_USER + DVS_SMTP_PASS   explicit SMTP
 *   MAIL_FROM + Jenkins' built-in sendmail            Jenkins pipeline
 * Otherwise it prints the mail and exits 0, so a dry run is the default.
 *
 * Recipients come from --to, else NOTIFY_TO / TEAM_LEAD_TO, else DVS_BUG_MAIL_TO.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const cwd = process.cwd();
const args = process.argv.slice(2);
const argOf = (name, fallback = "") => {
  const found = args.find((a) => a.startsWith(`--${name}=`));
  return found ? found.split("=").slice(1).join("=") : fallback;
};

const defectFile = path.resolve(
  cwd,
  process.env.DVS_DEFECT_FILE?.trim() || path.join("docs", "BUG_DVS.md"),
);
const reportsDir = path.join(cwd, "docs", "reports");
const triageReport = path.join(reportsDir, "ai-triage.md");
// The role runner writes one defect file per role and only merges the ones that
// are new into docs/BUG_DVS.md. A defect seen in an earlier run is deduplicated,
// so the master log keeps its OLD date even though it happened again. Reading the
// per-role files as well is what makes this mail reflect the current run.
const roleDefectDir = path.join(reportsDir, "defects");

/** Every defect log to read: the master log first, then each per-role file. */
function defectSources() {
  const sources = [];
  if (fs.existsSync(defectFile)) sources.push(defectFile);
  if (fs.existsSync(roleDefectDir)) {
    for (const entry of fs.readdirSync(roleDefectDir)) {
      if (entry.toLowerCase().endsWith(".md")) sources.push(path.join(roleDefectDir, entry));
    }
  }
  return sources;
}

const sources = defectSources();
if (sources.length === 0) {
  console.log("No defect log found, nothing to email.");
  process.exit(0);
}

/** Parses a window like 2h, 90m, 1d into milliseconds. */
function windowMs(value) {
  const match = /^(\d+)\s*([mhd])$/i.exec(String(value).trim());
  if (!match) return 24 * 60 * 60 * 1000;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  return amount * (unit === "h" ? 3_600_000 : unit === "d" ? 86_400_000 : 60_000);
}

const sinceMs = windowMs(argOf("since", process.env.DVS_BUG_MAIL_SINCE || "24h"));
const cutoff = Date.now() - sinceMs;

/**
 * Reads the defect records from every log, newest first.
 * De-duplicates on id so a record present in both the master log and a per-role
 * file is reported once.
 * @returns {object[]} Defects
 */
function readDefects() {
  const seen = new Set();
  const defects = [];

  for (const source of sources) {
    const text = fs.readFileSync(source, "utf-8");
    const matches = [...text.matchAll(/^### (DVS-\S+) — (.+)$/gm)];
    matches.forEach((match, index) => {
      const next = matches[index + 1];
      const block = text.slice(match.index, next ? next.index : text.length);
      const field = (label) =>
        String(new RegExp(`^- ${label}: (.*)$`, "m").exec(block)?.[1] ?? "").trim();
      const id = match[1];
      if (seen.has(id)) return;

      const defect = {
        id,
        title: match[2],
        date: field("Date"),
        role: field("Role"),
        area: field("Area"),
        severity: field("Severity"),
        testCase: field("Test case"),
        expected: field("Expected"),
        actual: field("Actual"),
        triage: field("AI triage"),
        status: field("Status") || "Open",
        source: path.relative(cwd, source),
      };

      // A role file holds this run's defects; the master log holds the history.
      // Keep both, but only when the record is inside the requested window.
      const at = Date.parse(defect.date);
      if (Number.isFinite(at) && at < cutoff) return;
      if (defect.status.toLowerCase() !== "open") return;

      seen.add(id);
      defects.push(defect);
    });
  }

  return defects.sort((left, right) => (Date.parse(right.date) || 0) - (Date.parse(left.date) || 0));
}

const defects = readDefects();
if (defects.length === 0) {
  console.log(`No defects recorded in the last ${argOf("since", "24h")}.`);
  process.exit(0);
}

/** Recipients: explicit flag, then repo notify vars, then the dedicated one. */
function recipients() {
  const explicit = argOf("to");
  if (explicit) return explicit;
  const joined = [process.env.NOTIFY_TO, process.env.TEAM_LEAD_TO, process.env.DVS_BUG_MAIL_TO]
    .filter(Boolean)
    .join(",");
  return joined;
}

const to = recipients();
if (!to) {
  console.log("No recipients. Pass --to=, or set NOTIFY_TO / TEAM_LEAD_TO / DVS_BUG_MAIL_TO.");
  process.exit(0);
}

const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");

const severityColour = (severity) =>
  severity === "S1" ? "#b91c1c" : severity === "S2" ? "#c2410c" : "#a16207";

const rows = defects
  .map(
    (defect) => `
  <tr>
    <td style="padding:14px 16px;border-bottom:1px solid #e5e9f0;vertical-align:top">
      <div style="font-weight:700;color:${severityColour(defect.severity)}">${esc(defect.severity)}</div>
      <div style="font-size:12px;color:#64748b;margin-top:2px">${esc(defect.id)}</div>
    </td>
    <td style="padding:14px 16px;border-bottom:1px solid #e5e9f0;vertical-align:top">
      <div style="font-weight:600">${esc(defect.title)}</div>
      <div style="font-size:12px;color:#64748b;margin-top:4px">
        ${esc(defect.role)} / ${esc(defect.area)} / case ${esc(defect.testCase)}
      </div>
      <div style="font-size:12px;color:#334155;margin-top:8px"><b>Actual:</b> ${esc(defect.actual)}</div>
      ${
        defect.triage
          ? `<div style="margin-top:10px;background:#eef7ff;border-left:3px solid #1a73e8;padding:9px 12px;font-size:12.5px;color:#0b3d91">
               <b>Triage suggestion:</b> ${esc(defect.triage)}
             </div>`
          : `<div style="margin-top:10px;font-size:12px;color:#94a3b8">No triage suggestion was captured.</div>`
      }
    </td>
  </tr>`,
  )
  .join("");

const counts = defects.reduce(
  (acc, defect) => ({ ...acc, [defect.severity]: (acc[defect.severity] ?? 0) + 1 }),
  {},
);
const summary = ["S1", "S2", "S3", "S4"]
  .filter((severity) => counts[severity])
  .map((severity) => `${severity}: ${counts[severity]}`)
  .join(" · ");

const html = `<!doctype html>
<html><body style="margin:0;background:#f4f6f8;font-family:-apple-system,'Segoe UI',sans-serif;color:#16202e">
<div style="max-width:820px;margin:0 auto;padding:26px 18px">
  <h2 style="margin:0 0 4px;font-size:21px">Open defects with triage</h2>
  <div style="color:#64748b;font-size:13px">${defects.length} defect(s) · ${esc(summary)} · ${new Date().toLocaleString()}</div>
  <table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #dfe6ef;border-radius:12px;margin-top:16px;overflow:hidden">
    <thead>
      <tr style="background:#f2f6fb">
        <th style="text-align:left;padding:11px 16px;font-size:11px;letter-spacing:.07em;color:#64748b;text-transform:uppercase">Severity</th>
        <th style="text-align:left;padding:11px 16px;font-size:11px;letter-spacing:.07em;color:#64748b;text-transform:uppercase">Defect</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="font-size:12px;color:#94a3b8;margin-top:16px">
    Triage suggestions are advisory. Verify against the evidence before changing code.
    Logs: ${esc(sources.map((s) => path.relative(cwd, s)).join(", "))}
  </p>
</div>
</body></html>`;

const subject = `DVS defects: ${defects.length} found (${summary})`;
const from = process.env.DVS_MAIL_FROM || process.env.MAIL_FROM || "dvs-automation@example.invalid";

/**
 * Chooses the transport from the environment.
 * @returns {{kind: string, send: (message: object) => Promise<void>}}
 */
function transport() {
  const host = process.env.DVS_SMTP_HOST;
  if (host) {
    const nodemailer = require("nodemailer");
    const mailer = nodemailer.createTransport({
      host,
      port: Number(process.env.DVS_SMTP_PORT || 587),
      secure: String(process.env.DVS_SMTP_SECURE).toLowerCase() === "true",
      auth: process.env.DVS_SMTP_USER
        ? { user: process.env.DVS_SMTP_USER, pass: process.env.DVS_SMTP_PASS }
        : undefined,
    });
    return { kind: `smtp:${host}`, send: (message) => mailer.sendMail(message) };
  }
  // Jenkins exports SENDMAIL_PATH in its shells when the mailer plugin is present.
  if (process.env.SENDMAIL_PATH) {
    return {
      kind: "sendmail",
      send: async (message) => {
        const { execFileSync } = await import("node:child_process");
        const header = [
          `To: ${message.to}`,
          `From: ${message.from}`,
          `Subject: ${message.subject}`,
          "MIME-Version: 1.0",
          'Content-Type: text/html; charset="utf-8"',
          "",
        ].join("\n");
        execFileSync(process.env.SENDMAIL_PATH, ["-t"], {
          input: `${header}${message.html}`,
          stdio: ["pipe", "ignore", "inherit"],
        });
      },
    };
  }
  return { kind: "dry-run", send: async () => undefined };
}

const channel = transport();
const message = { from, to, subject, html };

if (channel.kind === "dry-run") {
  console.log(`DRY RUN — no SMTP configured, so nothing was sent.`);
  console.log(`  To: ${to}`);
  console.log(`  Subject: ${subject}`);
  console.log(`  Defects: ${defects.length}`);
  console.log(`  Set DVS_SMTP_HOST (+ user/pass) to deliver, or run this from Jenkins.`);
  console.log(`  Preview file: docs/reports/defect-mail.html`);
  fs.mkdirSync(reportsDir, { recursive: true });
  fs.writeFileSync(path.join(reportsDir, "defect-mail.html"), html);
  process.exit(0);
}

try {
  await channel.send(message);
  console.log(`Emailed ${defects.length} defect(s) via ${channel.kind} to ${to}.`);
} catch (error) {
  // A mail failure must not fail the build; the defect log is the source of truth.
  console.error(`Mail could not be sent (${channel.kind}): ${error instanceof Error ? error.message : String(error)}`);
  fs.mkdirSync(reportsDir, { recursive: true });
  fs.writeFileSync(path.join(reportsDir, "defect-mail.html"), html);
  console.error("Saved the mail to docs/reports/defect-mail.html instead.");
  process.exit(0);
}

if (fs.existsSync(triageReport)) {
  console.log(`AI triage table also available at ${path.relative(cwd, triageReport)}.`);
}
