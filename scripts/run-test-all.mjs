#!/usr/bin/env node
/**
 * Runs the complete evaluation from a brand-new university, in one command.
 *
 *   node scripts/run-test-all.mjs
 *   node scripts/run-test-all.mjs --keep-university
 *   node scripts/run-test-all.mjs --skip-api
 *
 * Why one chain instead of separate commands
 * ------------------------------------------
 * The per-role suites sign in as the Admin and five role accounts. Those
 * accounts belong to exactly one university. Running the suites against
 * whatever `.env` already holds tests the university from a previous run and
 * hides every provisioning regression.
 *
 * The chain therefore always starts from a clean tenant:
 *
 *   1) blank   Blank the stale tenant values so nothing from the previous run
 *              can leak into this one. Platform, browser and database settings
 *              stay untouched.
 *   2) provision
 *              Create a brand-new university, complete the Admin handover with
 *              the permanent password, and write WEB_APP_URL + DVS_ADMIN_*.
 *   3) roles   Run the API role workflow, which creates the User Manager,
 *              Chairman, Chief Examiner, Evaluator and Scanner Operator on that
 *              new university and writes their logins to `.env`.
 *   4) cases   Run the seven per-role test-case suites against that university.
 *
 * Each step stops the chain on failure: a missing university or a missing role
 * account would otherwise turn every later spec into a skip.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cwd = process.cwd();
const args = process.argv.slice(2);
const keepUniversity = args.includes("--keep-university");
const skipRoles = args.includes("--skip-api");
const noOpen = args.includes("--no-open");
const extra = args.filter(
  (argument) =>
    argument !== "--keep-university" && argument !== "--skip-api" && argument !== "--no-open",
);

const formatDuration = (ms) => {
  const seconds = Math.round(ms / 1000);
  return seconds >= 60
    ? `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`
    : `${seconds}s`;
};

/**
 * Runs one step with inherited output and returns its exit code.
 * @param {string} label - Step label shown in the console
 * @param {string} command - Executable to run
 * @param {string[]} commandArgs - Arguments for the executable
 * @param {NodeJS.ProcessEnv} [env] - Extra environment for this step only
 * @returns {{ code: number, duration: number }}
 */
function runStep(label, command, commandArgs, env) {
  console.log(`\n${"=".repeat(72)}\n${label}\n${"=".repeat(72)}`);
  const started = Date.now();
  // The Node executable path contains spaces on Windows ("C:\Program Files\nodejs"),
  // so the command must not be re-parsed by a shell.
  const result = spawnSync(command, commandArgs, {
    stdio: "inherit",
    cwd,
    shell: false,
    env: { ...process.env, ...env },
  });
  const duration = Date.now() - started;
  const code = result.status ?? 1;
  console.log(`\n${code === 0 ? "✔" : "✖"} ${label} (${formatDuration(duration)})`);
  return { code, duration };
}

/**
 * Reads a value from `.env` as it exists on disk now.
 * @param {string} key - Environment variable name
 * @returns {string} Trimmed value, or an empty string when absent
 */
function readEnv(key) {
  if (!fs.existsSync(".env")) return "";
  const match = new RegExp(`^${key}=(.*)$`, "m").exec(fs.readFileSync(".env", "utf-8"));
  return match ? match[1].trim() : "";
}

const started = Date.now();
const steps = [];

// 1) Blank the stale tenant so this run cannot test the previous university.
const blank = runStep("1) Blank the previous university from .env", process.execPath, [
  path.join("scripts", "ci-blank-tenant.mjs"),
]);
steps.push({ label: "blank", ...blank });
if (blank.code !== 0) process.exit(blank.code);

if (!keepUniversity) {
  // 2) Provision a brand-new university and complete the Admin handover.
  const bootstrap = runStep(
    "2) Provision a new university and complete the Admin first login",
    process.execPath,
    [path.join("scripts", "run-platform.mjs"), "--bootstrap-only", ...extra],
  );
  steps.push({ label: "provision", ...bootstrap });
  if (bootstrap.code !== 0) {
    console.error(
      "\n✖ Provisioning failed, so no suite ran. Every spec would have skipped itself " +
        "against the blank tenant.",
    );
    process.exit(bootstrap.code);
  }
} else {
  console.log("\n· --keep-university: reusing the tenant already in .env");
}

const tenantUrl = readEnv("WEB_APP_URL");
if (!tenantUrl) {
  console.error(
    "\n✖ WEB_APP_URL is still blank after provisioning.\n" +
      "  The role suites would skip themselves. Check the platform credential and rebuild.",
  );
  process.exit(1);
}
console.log(`\n· University under test: ${tenantUrl}`);

if (!skipRoles) {
  // 3) Create the five role accounts on this university and persist their logins.
  const roles = runStep("3) Create the five role accounts on the new university", process.execPath, [
    path.join("node_modules", "playwright", "cli.js"),
    "test",
    "--project=workflow-api",
    "--workers=1",
    ...extra,
  ]);
  steps.push({ label: "roles", ...roles });
  if (roles.code !== 0) {
    console.error(
      "\n✖ The role workflow failed, so the per-role suites would sign in as accounts " +
        "that do not exist on this university.",
    );
    process.exit(roles.code);
  }
} else {
  console.log("\n· --skip-api: not creating role accounts");
}

const missingRoles = [
  "DVS_USER_MANAGER_EMAIL",
  "DVS_CHAIRMAN_EMAIL",
  "DVS_CHIEF_EMAIL",
  "DVS_EVALUATOR_EMAIL",
  "DVS_SCANNER_EMAIL",
].filter((key) => !readEnv(key));
if (missingRoles.length > 0) {
  console.error(
    `\n✖ Role logins missing from .env: ${missingRoles.join(", ")}\n` +
      "  Those role suites would skip themselves. Re-run without --skip-api.",
  );
  process.exit(1);
}

// 4) Run the seven per-role test-case suites against this university.
const cases = runStep(
  "4) Run all per-role test cases",
  process.execPath,
  [
    path.join("scripts", "run-testcases.mjs"),
    ...(noOpen ? ["--no-open"] : []),
    ...extra,
  ],
  { DVS_TENANT_UNDER_TEST: tenantUrl },
);
steps.push({ label: "cases", ...cases });

const total = Date.now() - started;
console.log(
  `\n${"=".repeat(72)}\nCHAIN COMPLETE · ${formatDuration(total)}\n` +
    `  University: ${tenantUrl}\n` +
    steps.map((step) => `  ${step.code === 0 ? "✔" : "✖"} ${step.label}`).join("\n") +
    "\n  Summary: docs/reports/testcases-summary.html\n" +
    `${"=".repeat(72)}\n`,
);

process.exit(cases.code === 0 ? 0 : 1);
