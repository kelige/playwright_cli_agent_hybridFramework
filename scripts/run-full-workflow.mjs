#!/usr/bin/env node
/**
 * Runs one complete university workflow in a single command.
 *
 *   npm run test:workflow-full
 *   npm run test:workflow-full -- --reuse
 *   npm run test:workflow-full -- --bootstrap-only
 *
 * The chain, in order:
 *
 *   1) provision  Platform Admin creates a brand-new university and completes the
 *                 administrator handover. Writes WEB_APP_URL and the Admin
 *                 credentials into `.env`. Skipped with `--reuse`, which keeps the
 *                 university already recorded there.
 *   2) workflow   The live end-to-end run: the Admin builds the academic tree,
 *                 configures and submits papers, activates the evaluation centre,
 *                 provisions Chairmen, the Chairmen nominate Chiefs, the Chiefs
 *                 register Evaluators, the User Manager provisions the Scanner
 *                 Operator, the Scanner digitizes and submits packets, the
 *                 Evaluators face-verify and mark, and the Admin receives a
 *                 result for every script.
 *
 * That is the whole chain from creating the university to the Admin result, with
 * no manual step between. The Evaluator face gate is human-in-the-loop: the
 * browser is headed, so the run waits at the camera for as long as
 * FACE_ENROLLMENT_TIMEOUT_MS allows (0 = wait until the application confirms).
 *
 * Output:
 *   docs/reports/workflow-summary.html             milestone checklist (published by Jenkins)
 *   docs/reports/DVS-UNIVERSITY-RESULTS-<tag>.html per-script results page
 *   docs/reports/DVS-UNIVERSITY-RESULTS-<tag>.csv  same rows, machine readable
 *   reports/index.html                             Playwright HTML report
 *   reports/results.xml                            JUnit, for the Jenkins gate
 */
import path from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const reuse = args.includes("--reuse");
const bootstrapOnly = args.includes("--bootstrap-only");
const extra = args.filter((argument) => !["--reuse", "--bootstrap-only"].includes(argument));

/** Runs one Playwright project and returns its exit code. */
function runProject(project, projectArgs) {
  return (
    spawnSync("npx", ["playwright", "test", `--project=${project}`, ...projectArgs], {
      stdio: "inherit",
      shell: true,
      // `npx` resets npm_lifecycle_event, so the `workflow` project would not be
      // defined in the child run. The flag makes it available explicitly.
      env: { ...process.env, DVS_LIVE_WORKFLOW: "true" },
    }).status ?? 1
  );
}

if (reuse) {
  console.log("\n· --reuse: keeping the university already recorded in .env");
} else {
  console.log("\n1) Provisioning a brand-new university…");
  const provision = runProject("platform", extra);
  if (provision !== 0) {
    console.error(
      "\n✖ Provisioning failed, so the workflow would skip itself.\n" +
        "  Check PLATFORM_URL and the platform admin credentials, then rerun.",
    );
    process.exit(provision);
  }
  if (bootstrapOnly) {
    console.log("\n✔ University created; stopping because --bootstrap-only was passed.");
    process.exit(0);
  }
}

console.log("\n2) Running the live end-to-end workflow…");
const workflow = runProject("workflow", extra);

console.log(
  workflow === 0
    ? "\n✔ Complete: university created → evaluated → Admin result.\n" +
        "  Summary: docs/reports/workflow-summary.html\n" +
        "  Results: docs/reports/DVS-UNIVERSITY-RESULTS-*.html\n"
    : "\n✖ The workflow did not complete. See reports/index.html for the failing step.\n",
);

process.exit(workflow);
