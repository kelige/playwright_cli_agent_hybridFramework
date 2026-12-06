#!/usr/bin/env node
/**
 * Reads a finished JUnit result file and writes an automated triage summary.
 *
 *   npm run ai:triage
 *   npm run ai:triage -- reports/results.xml
 *
 * For every failed or flaky test it uses the configured model or transparent
 * local evidence rules, then writes docs/reports/ai-triage.md. It never changes
 * a verdict. Set DVS_AI_TRIAGE=false to disable triage.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const cwd = process.cwd();
const target = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "reports/results.xml";
const file = path.resolve(cwd, target);

const apiKey = process.env.DVS_AI_API_KEY?.trim() || "";
if (process.env.DVS_AI_TRIAGE?.toLowerCase() === "false") {
  console.log("Triage is disabled by DVS_AI_TRIAGE=false.");
  process.exit(0);
}
if (!fs.existsSync(file)) {
  console.log(`No JUnit file at ${target}. Run a suite first.`);
  process.exit(0);
}

const baseUrl = (process.env.DVS_AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
const model = process.env.DVS_AI_MODEL?.trim() || "gpt-4o-mini";
const text = fs.readFileSync(file, "utf-8");

/**
 * Pulls failing test cases from JUnit XML without adding an XML dependency.
 * @param {string} xml - JUnit document
 * @returns {{name: string, message: string}[]} Failures
 */
function failures(xml) {
  const found = [];
  const pattern = /<testcase\b[^>]*\bname="([^"]*)"[^>]*>([\s\S]*?)<\/testcase>/g;
  for (const match of xml.matchAll(pattern)) {
    const body = match[2];
    const failure = /<failure\b[^>]*>([\s\S]*?)<\/failure>/.exec(body);
    const error = /<error\b[^>]*>([\s\S]*?)<\/error>/.exec(body);
    const raw = failure?.[1] ?? error?.[1];
    if (!raw) continue;
    found.push({ name: match[1], message: raw.replace(/<[^>]+>/g, " ").trim().slice(0, 800) });
  }
  return found;
}

const failed = failures(text).slice(0, 25);
if (failed.length === 0) {
  console.log("No failures in the JUnit file, nothing to triage.");
  process.exit(0);
}

const system = {
  role: "system",
  content:
    "You triage Playwright test failures. Classify from the given message only. Reply as a " +
    "JSON array of objects with keys name, category, likelyCause, nextStep, confidence. " +
    "category is one of product-defect, test-defect, environment, data, timing, unknown. " +
    "Keep likelyCause and nextStep to one sentence each.",
};

const user = {
  role: "user",
  content: failed.map((item) => `- ${item.name}: ${item.message}`).join("\n"),
};

/** Parses the first JSON array in the answer. */
function parseArray(value) {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(value);
  const body = fenced ? fenced[1] : value;
  const start = body.indexOf("[");
  const end = body.lastIndexOf("]");
  if (start < 0 || end <= start) return [];
  try {
    return JSON.parse(body.slice(start, end + 1));
  } catch {
    return [];
  }
}

/** Local fallback that classifies only signals present in the failure message. */
function localTriage(item) {
  const evidence = item.message.toLowerCase();
  let category = "unknown";
  let likelyCause = "The captured text does not point clearly to one failure class.";
  let nextStep = "Review the screenshot, DOM snapshot and test output together.";
  let confidence = "low";

  if (/econnrefused|enotfound|dns|net::err_|connection refused|502|503|service unavailable/.test(evidence)) {
    category = "environment";
    likelyCause = "The error text points to a network or service availability problem.";
    nextStep = "Check application health and network access, then rerun the same case.";
    confidence = "medium";
  } else if (/strict mode violation|selector|locator.*not found|no element matched/.test(evidence)) {
    category = "test-defect";
    likelyCause = "The locator evidence suggests the test may target a missing or ambiguous element.";
    nextStep = "Compare the locator with the captured DOM and confirm the intended control.";
  } else if (/timeout|timed out|waiting for|exceeded.*timeout/.test(evidence)) {
    category = "timing";
    likelyCause = "The operation did not complete before its timeout.";
    nextStep = "Check the captured page state to see whether the expected action completed late or never started.";
  } else if (/duplicate|already exists|unique constraint|not found|missing record|invalid data/.test(evidence)) {
    category = "data";
    likelyCause = "The error text points to missing, duplicate or invalid test data.";
    nextStep = "Verify the case data and target record before rerunning.";
    confidence = "medium";
  } else if (/expect|assert|expected|received|tohave|tobe/.test(evidence)) {
    category = "product-defect";
    likelyCause = "An assertion mismatch was captured; observed behavior may differ from the documented expectation.";
    nextStep = "Verify the expected and actual values against the screenshot and case steps.";
  }

  return { name: item.name, category, likelyCause, nextStep, confidence };
}

let rows = [];
let engine = "local-rules";
if (apiKey) {
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [system, user], temperature: 0.1, max_tokens: 1_800 }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} ${await response.text()}`);
    const answer = (await response.json()).choices?.[0]?.message?.content?.trim() ?? "";
    rows = parseArray(answer);
    if (rows.length > 0) engine = model;
    else console.log("Model returned no usable triage; using local evidence rules.");
  } catch (error) {
    console.log(`Remote AI unavailable (${error instanceof Error ? error.message : String(error)}); using local evidence rules.`);
  }
} else {
  console.log("DVS_AI_API_KEY is not set; using local evidence rules.");
}
if (rows.length === 0) rows = failed.map(localTriage);
const cell = (value) => String(value ?? "").replace(/\|/g, "\\|");

const markdown = [
  "# AI failure triage",
  "",
  `- Date: ${new Date().toISOString()}`,
  `- Source: ${target}`,
  `- Engine: ${engine}`,
  `- Failures: ${failed.length}`,
  "",
  "Advisory only. Each row is a first reading from the captured message; the recorded",
  "evidence and the human review remain the source of truth.",
  "",
  "| Test | Category | Likely cause | Next step | Confidence |",
  "| --- | --- | --- | --- | --- |",
  ...(rows.length > 0
    ? rows.map(
        (row) =>
          `| ${cell(row.name)} | ${cell(row.category)} | ${cell(row.likelyCause)} | ${cell(row.nextStep)} | ${cell(row.confidence)} |`,
      )
    : failed.map((item) => `| ${cell(item.name)} | unknown | No triage returned | Read the message above | low |`)),
  "",
].join("\n");

const outDir = path.join(cwd, "docs", "reports");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "ai-triage.md");
fs.writeFileSync(outFile, markdown);
console.log(`Wrote ${path.relative(cwd, outFile)} (${failed.length} failure(s)).`);
