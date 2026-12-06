#!/usr/bin/env node
/**
 * Builds a whole university at the scale you choose, then tests it.
 *
 *   npm run scale
 *   npm run scale -- --programmes=3 --evaluators=2
 *
 * The command is one chain:
 *
 *   1) blank      Clear the previous university from `.env` so stale logins
 *                 cannot leak into this run. Platform/browser/database settings
 *                 are kept.
 *   2) provision  Create a brand-new university on the platform console and
 *                 complete the administrator handover.
 *   3) plan       Ask, in this terminal, how many programmes, academic years,
 *                 exam sessions, courses, subjects, chairmen, chief examiners
 *                 and evaluators per chief the university should have. The
 *                 answers are written to `testdata/scale-plan.json`.
 *   4) workflow   Run the continuous end-to-end workflow against the new
 *                 university: the planned academic tree is built first, then the
 *                 single Admin -> report receipt journey runs through it.
 *   5) results    Print where the report, end-of-flow summary and defect file are.
 *
 * Options:
 *   --programmes=<n> --academic-years=<n> --sessions=<n> --courses=<n>
 *   --subjects=<n> --chairmen=<n> --chiefs=<n> --evaluators=<n>
 *   --yes            Accept every suggested count (no prompts)
 *   --keep-university  Reuse the tenant already in `.env`; do not provision
 *   --headed         Open a visible browser
 *   --no-open        Do not open the report when finished
 */
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import {
  askScalePlan,
  renderScalePlan,
  warnIfLarge,
  writeScalePlan,
  PLAN_FILE,
} from "./scale-plan.mjs";

const cwd = process.cwd();
const args = process.argv.slice(2);
const flagsWithValue = new Set([
  "--programmes",
  "--academic-years",
  "--sessions",
  "--courses",
  "--subjects",
  "--chairmen",
  "--chiefs",
  "--evaluators",
  "--scripts",
]);
const planArgs = args.filter((argument) =>
  [...flagsWithValue].some((flag) => argument.startsWith(`${flag}=`)),
);
const keepUniversity = args.includes("--keep-university");
const assumeYes = args.includes("--yes") || args.includes("-y");
const headed = args.includes("--headed");
const noOpen = args.includes("--no-open");
const extra = args.filter(
  (argument) =>
    !planArgs.includes(argument) &&
    !["--keep-university", "--yes", "-y", "--headed", "--no-open"].includes(argument),
);

const REPORT_DIR = path.join("reports", "scale");
const CUSTOM_DIR = path.join("custom-report", "scale");
const DEFECT_FILE = path.join("docs", "reports", "defects", "scale.md");
const CASE_HTML = path.join("docs", "reports", "testcase-results", "scale.html");
const CASE_JSONL = path.join("docs", "reports", "testcase-results", "scale.cases.jsonl");

const formatDuration = (ms) => {
  const seconds = Math.round(ms / 1000);
  return seconds >= 60
    ? `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`
    : `${seconds}s`;
};

/**
 * Runs one step with inherited output and returns its exit code.
 * @param {string} label - Step label shown in the console
 * @param {string[]} commandArgs - Node script path and its arguments
 * @param {NodeJS.ProcessEnv} [env] - Extra environment for this step only
 * @returns {{ code: number, duration: number }}
 */
function runStep(label, commandArgs, env) {
  console.log(`\n${"=".repeat(72)}\n${label}\n${"=".repeat(72)}`);
  const started = Date.now();
  const result = spawnSync(process.execPath, commandArgs, {
    stdio: "inherit",
    cwd,
    env: { ...process.env, ...env },
  });
  const duration = Date.now() - started;
  console.log(`\n${result.status === 0 ? "✔" : "✖"} ${label} (${formatDuration(duration)})`);
  return { code: result.status ?? 1, duration };
}

/** Reads a value from `.env` as it exists on disk now. */
function readEnv(key) {
  if (!fs.existsSync(".env")) return "";
  const match = new RegExp(`^${key}=(.*)$`, "m").exec(fs.readFileSync(".env", "utf-8"));
  return match ? match[1].trim() : "";
}

/** Opens a file or folder with the operating system's default handler. */
function open(target) {
  const command =
    process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
  const commandArgs = process.platform === "win32" ? ["/c", "start", "", target] : [target];
  spawn(command, commandArgs, { detached: true, stdio: "ignore" }).unref();
}

const started = Date.now();
const steps = [];

if (keepUniversity) {
  console.log("\n· --keep-university: reusing the tenant already in .env");
} else {
  // 1) Clear the previous university so this run cannot test stale logins.
  const blank = runStep("1) Blank the previous university from .env", [
    path.join("scripts", "ci-blank-tenant.mjs"),
  ]);
  steps.push({ label: "blank", ...blank });
  if (blank.code !== 0) process.exit(blank.code);

  // 2) Provision a brand-new university and complete the Admin handover.
  const provision = runStep(
    "2) Provision a new university and complete the Admin first login",
    [path.join("scripts", "run-platform.mjs"), "--bootstrap-only", ...extra],
  );
  steps.push({ label: "provision", ...provision });
  if (provision.code !== 0) {
    console.error(
      "\n✖ Provisioning failed, so no record can be created. The scale suite would skip itself.",
    );
    process.exit(provision.code);
  }
}

const tenantUrl = readEnv("WEB_APP_URL");
if (!tenantUrl) {
  console.error(
    "\n✖ WEB_APP_URL is still blank after provisioning.\n" +
      "  Every scale case would skip itself. Check the platform credential and rebuild.",
  );
  process.exit(1);
}
console.log(`\n· University under test: ${tenantUrl}`);

// 3) Ask the shape of this university in the terminal.
const planStep = "3) Plan the university";
console.log(`\n${"=".repeat(72)}\n${planStep}\n${"=".repeat(72)}`);
// In a terminal the counts are asked here and answered by the operator. On an
// unattended/CI run there is nobody to answer, so the suggestions (or the
// `--flag` values) are used and the plan is still written.
const plan = await askScalePlan({
  args: planArgs,
  assumeYes,
  interactive: process.stdin.isTTY && !assumeYes,
});
renderScalePlan(plan);
warnIfLarge(plan);
writeScalePlan({ ...plan, tenantUrl });
console.log(`✔ Plan written to ${path.relative(cwd, PLAN_FILE)}`);

// 4) Build the records from the plan and test every layer.
fs.rmSync(path.join(cwd, REPORT_DIR), { recursive: true, force: true });
fs.rmSync(path.join(cwd, CUSTOM_DIR), { recursive: true, force: true });
fs.mkdirSync(path.dirname(path.join(cwd, DEFECT_FILE)), { recursive: true });
fs.rmSync(path.join(cwd, DEFECT_FILE), { force: true });

const tests = runStep(
  "4) Build the planned university and run the end-to-end workflow",
  [
    path.join("node_modules", "playwright", "cli.js"),
    "test",
    "--project=workflow",
    "--grep",
    "@end-to-end",
    "--workers=1",
    `--output=test-results/scale`,
    ...extra,
  ],
  {
    // `npx playwright` resets npm_lifecycle_event, so the workflow project only
    // exists when the flag is set explicitly.
    DVS_LIVE_WORKFLOW: "true",
    PW_REPORT_DIR: REPORT_DIR,
    PW_JUNIT_FILE: path.join(REPORT_DIR, "results.xml"),
    CUSTOM_REPORT_DIR: CUSTOM_DIR,
    CASE_RESULTS_FILE: CASE_HTML,
    CASE_RESULTS_JSONL: CASE_JSONL,
    CASE_RESULTS_OPEN: "false",
    DVS_DEFECT_FILE: DEFECT_FILE,
    DVS_TENANT_UNDER_TEST: tenantUrl,
    // The spec reads the saved plan, but passing the value keeps a run that
    // overrides the plan on the command line consistent with its prompts.
    DVS_SCRIPTS_PER_PAPER: String(plan.scriptsPerPaper),
  },
);
steps.push({ label: "workflow", ...tests });

// 5) Results.
const defectCount = (() => {
  const file = path.join(cwd, DEFECT_FILE);
  if (!fs.existsSync(file)) return 0;
  return (fs.readFileSync(file, "utf-8").match(/^### DVS-/gm) ?? []).length;
})();

const report = path.join(cwd, REPORT_DIR, "index.html");
console.log(
  `\n${"=".repeat(72)}\nSCALE WORKFLOW COMPLETE · ${formatDuration(Date.now() - started)}\n` +
    `  University: ${tenantUrl}\n` +
    `  Plan:       ${plan.programmes} programmes, ${plan.academicYears} academic years, ` +
    `${plan.examSessions} sessions, ${plan.courses} courses, ${plan.subjects} subjects, ` +
    `${plan.chairmen} chairmen, ${plan.chiefs} chiefs, ${plan.evaluatorsPerChief} evaluators/chief\n` +
    steps.map((step) => `  ${step.code === 0 ? "✔" : "✖"} ${step.label}`).join("\n") +
    `\n  Workflow:   ${tests.code === 0 ? "completed" : "failed"}\n` +
    `  Defects:    ${defectCount} (${DEFECT_FILE})\n` +
    (fs.existsSync(report) ? `  Report:     ${report}\n` : "") +
    `  Plan file:  ${path.relative(cwd, PLAN_FILE)}\n` +
    `${"=".repeat(72)}\n`,
);

if (!process.env.CI && !noOpen && fs.existsSync(report)) open(report);
process.exit(tests.code);
