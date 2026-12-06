#!/usr/bin/env node
/**
 * Drafts Playwright specs for documented cases that no spec references yet.
 *
 *   npm run ai:generate -- --role=chairman --limit=5
 *   npm run ai:generate -- --role=chairman --limit=5 --apply
 *
 * Input is grounded, not imagined:
 *   - the pending case rows written by `npm run testcases:coverage`
 *     (docs/reports/testcase-pending.csv)
 *   - the live page objects and the role's prompt file, so locators and steps
 *     follow what the framework already does
 *
 * Output is a draft spec under tests/generated/<role>.draft.spec.ts. A draft is
 * NOT wired into a project and does not count as coverage, so a human must
 * review it and move it into tests/<layer>/testcases/ before it runs.
 *
 * Default is a dry run: it prints the draft and writes it only with --apply.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { parse } = require("csv-parse/sync");

const cwd = process.cwd();
const args = process.argv.slice(2);
const roleArg = args.find((a) => a.startsWith("--role="))?.split("=")[1] ?? "chairman";
const limitArg = Number(args.find((a) => a.startsWith("--limit="))?.split("=")[1] ?? 5);
const apply = args.includes("--apply");
const limit = Number.isFinite(limitArg) && limitArg > 0 ? Math.floor(limitArg) : 5;

const ROLE_SLUGS = {
  "platform-admin": "Platform Admin",
  admin: "University Admin",
  chairman: "Chairman",
  chief: "Chief Examiner",
  evaluator: "Evaluator",
  "scanner-operator": "Scanner Operator",
  "user-manager": "User Manager",
};

const apiKey = process.env.DVS_AI_API_KEY?.trim() || "";
if (!apiKey) {
  console.error("AI generation needs DVS_AI_API_KEY.");
  process.exit(2);
}

const pendingFile = path.join(cwd, "docs", "reports", "testcase-pending.csv");
if (!fs.existsSync(pendingFile)) {
  console.error("Missing docs/reports/testcase-pending.csv. Run `npm run testcases:coverage` first.");
  process.exit(2);
}

const baseUrl = (process.env.DVS_AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
const model = process.env.DVS_AI_MODEL?.trim() || "gpt-4o-mini";

/**
 * Sends one chat completion.
 * @param {object[]} messages - Chat messages
 * @returns {Promise<string>} Assistant text
 */
async function complete(messages) {
  const controller = new AbortController();
  const timeout = Number(process.env.DVS_AI_TIMEOUT_MS ?? 60_000);
  const timer = setTimeout(() => controller.abort(), Number.isFinite(timeout) ? timeout : 60_000);
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature: 0.15, max_tokens: 2_600 }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} ${await response.text()}`);
    const body = await response.json();
    return body.choices?.[0]?.message?.content?.trim() ?? "";
  } finally {
    clearTimeout(timer);
  }
}

/** Reads pending rows for one role. */
function pendingRows(role) {
  const label = ROLE_SLUGS[role] ?? role;
  const rows = parse(fs.readFileSync(pendingFile), { columns: true, skip_empty_lines: true });
  return rows.filter((row) => String(row.Role ?? "").toLowerCase() === label.toLowerCase());
}

/** Concatenates page-object source so the model follows real locators. */
function pageObjectContext() {
  const dir = path.join(cwd, "pages");
  if (!fs.existsSync(dir)) return "";
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => `// pages/${file}\n${fs.readFileSync(path.join(dir, file), "utf-8").slice(0, 1_800)}`)
    .join("\n\n");
}

/** Role prompt file, if present. */
function promptContext() {
  const file = path.join(cwd, "prompts", "KTR_WEB_TEST_PROMPTS.md");
  return fs.existsSync(file) ? fs.readFileSync(file, "utf-8").slice(0, 4_000) : "";
}

const rows = pendingRows(roleArg).slice(0, limit);
if (rows.length === 0) {
  console.log(`No pending cases for role "${roleArg}".`);
  process.exit(0);
}

const system = {
  role: "system",
  content:
    "You write Playwright Test specs for an existing TypeScript framework. Follow the " +
    "framework's rules exactly: assert business outcomes, use getByRole then getByLabel " +
    "before CSS, wrap each documented case in check('<CASE_ID>', {...}, async () => {...}) " +
    "from utils/defectLog so a failure is recorded not thrown, and never invent selectors " +
    "that the supplied page objects do not expose. If a case cannot be automated from the " +
    "given page objects, say so instead of guessing. Reply with one TypeScript code block " +
    "and no prose.",
};

const user = {
  role: "user",
  content: [
    `Role: ${ROLE_SLUGS[roleArg] ?? roleArg}`,
    "",
    "Documented cases to automate:",
    ...rows.map(
      (row) =>
        `- ${row.ID} [${row["Test Layer"]}/${row["Test Type"]}/${row.Severity}] ${row.Title}\n` +
        `  Preconditions: ${row.Preconditions}\n` +
        `  Steps: ${row.Steps}\n` +
        `  Expected: ${row["Expected Result"]}\n` +
        `  Test data: ${row["Test Data"]}\n` +
        `  Notes: ${row.Notes}`,
    ),
    "",
    "Existing page objects (follow these locators):",
    pageObjectContext(),
    "",
    "Role behaviour capture (ground truth for screens and steps):",
    promptContext(),
    "",
    "Produce one spec that covers every case above. Import { expect, test } from " +
      "@playwright/test, import check from utils/defectLog, sign in with roleCredentials/" +
      "signInRole when the case needs the role session, and skip clearly when the " +
      "environment is not provisioned. Put each case in its own check() block.",
  ].join("\n"),
};

let answer;
try {
  answer = await complete([system, user]);
} catch (error) {
  console.error(`Generation failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

const fenced = /```(?:ts|typescript)?\s*([\s\S]*?)```/i.exec(answer);
const code = (fenced ? fenced[1] : answer).trim();
const header =
  `// DRAFT — generated by scripts/ai-generate-specs.mjs (${model}).\n` +
  `// Cases: ${rows.map((row) => row.ID).join(", ")}\n` +
  `// Not wired into a Playwright project. Review locators, then move the file\n` +
  `// into tests/<layer>/testcases/ so the coverage scan can see it.\n\n`;
const target = path.join(cwd, "tests", "generated", `${roleArg}.draft.spec.ts`);

if (!apply) {
  console.log(`${header}${code}\n`);
  console.log(`Dry run. Re-run with --apply to write ${path.relative(cwd, target)}.`);
  process.exit(0);
}

fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, `${header}${code}\n`);
console.log(`Wrote ${path.relative(cwd, target)} with ${rows.length} case(s). Review before moving it.`);
