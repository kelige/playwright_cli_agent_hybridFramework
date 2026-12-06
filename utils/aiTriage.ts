import { test } from "@playwright/test";
import {
  aiComplete,
  aiEnabled,
  aiUnavailableReason,
  parseJsonLoose,
  type AiMessage,
} from "./aiClient";
import { loadCases } from "./caseManifest";

/**
 * AI failure triage.
 *
 * Runs by default. It uses the configured model when available and falls back
 * to local evidence rules when credentials or the remote service are missing.
 * It asks whether the failure points to a product defect, test defect, data,
 * timing or environment issue, and names one concrete next step.
 *
 * The answer is advisory. It is appended to the defect record so a reviewer sees
 * a first opinion next to the raw evidence, and it never changes a verdict.
 */

export type TriageCategory =
  | "product-defect"
  | "test-defect"
  | "environment"
  | "data"
  | "timing"
  | "unknown";

export type TriageResult = {
  category: TriageCategory;
  likelyCause: string;
  nextStep: string;
  confidence: "high" | "medium" | "low";
  model: string;
};

export type TriageInput = {
  testCase?: string;
  title: string;
  expected?: string;
  actual: string;
  test?: string;
  role?: string;
  area?: string;
};

export type TriageAttempt = {
  result: TriageResult | null;
  reason?: string;
};

/** Triage runs by default; set DVS_AI_TRIAGE=false to disable it. */
export function triageEnabled(): boolean {
  return process.env.DVS_AI_TRIAGE?.toLowerCase() !== "false";
}

/** Explains why an AI request cannot run with the current configuration. */
function triageDisabledReason(): string {
  return process.env.DVS_AI_TRIAGE?.toLowerCase() === "false"
    ? "DVS_AI_TRIAGE is false"
    : "Triage is disabled";
}

/** Applies transparent local rules when a remote model cannot be used. */
function localTriage(input: TriageInput): TriageResult {
  const evidence = `${input.title}\n${input.expected ?? ""}\n${input.actual}`.toLowerCase();
  let category: TriageCategory = "unknown";
  let likelyCause = "The captured text does not point clearly to one failure class.";
  let nextStep = "Review the screenshot, DOM snapshot and test output together.";
  let confidence: TriageResult["confidence"] = "low";

  if (/econnrefused|enotfound|dns|net::err_|connection refused|502|503|service unavailable/.test(evidence)) {
    category = "environment";
    likelyCause = "The error text points to a network or service availability problem.";
    nextStep = "Check application health and network access, then rerun the same case.";
    confidence = "medium";
  } else if (/strict mode violation|selector|locator.*not found|no element matched/.test(evidence)) {
    category = "test-defect";
    likelyCause = "The locator evidence suggests the test may target a missing or ambiguous element.";
    nextStep = "Compare the locator with the captured DOM and confirm the intended control.";
    confidence = "low";
  } else if (/timeout|timed out|waiting for|exceeded.*timeout/.test(evidence)) {
    category = "timing";
    likelyCause = "The operation did not complete before its timeout.";
    nextStep = "Check the captured page state to see whether the expected action completed late or never started.";
    confidence = "low";
  } else if (/duplicate|already exists|unique constraint|not found|missing record|invalid data/.test(evidence)) {
    category = "data";
    likelyCause = "The error text points to missing, duplicate or invalid test data.";
    nextStep = "Verify the case data and target record before rerunning.";
    confidence = "medium";
  } else if (/expect|assert|expected|received|tohave|tobe/.test(evidence)) {
    category = "product-defect";
    likelyCause = "An assertion mismatch was captured; the observed behavior may differ from the documented expectation.";
    nextStep = "Verify the expected and actual values against the screenshot and case steps.";
    confidence = "low";
  }

  return { category, likelyCause, nextStep, confidence, model: "local-rules" };
}

/**
 * Builds the grounded prompt for one failure.
 * @param input - Observed failure
 * @returns Chat messages, system first
 */
function buildMessages(input: TriageInput): AiMessage[] {
  let documented = "";
  if (input.testCase) {
    const bare = input.testCase.split("/")[0];
    const row = loadCases().get(bare);
    if (row) {
      documented = [
        `Documented case ${row.ID} (${row.Role} / ${row.Area})`,
        `Title: ${row.Title}`,
        `Steps: ${row.Steps}`,
        `Expected result: ${row.Expected}`,
        `Test data: ${row.TestData}`,
      ].join("\n");
    }
  }

  const system: AiMessage = {
    role: "system",
    content:
      "You triage failures in a Playwright + TypeScript test framework for a multi-tenant " +
      "digital evaluation system. Classify only from the evidence given. Do not invent " +
      "log lines, endpoints or DOM. Reply with one JSON object and nothing else, using " +
      "the keys category, likelyCause, nextStep, confidence. category is one of " +
      "product-defect, test-defect, environment, data, timing, unknown. likelyCause and " +
      "nextStep are one sentence each. confidence is high, medium or low.",
  };

  const user: AiMessage = {
    role: "user",
    content: [
      documented,
      `Test: ${input.title}`,
      input.role ? `Role: ${input.role}` : "",
      input.area ? `Area: ${input.area}` : "",
      input.expected ? `Expected: ${input.expected}` : "",
      `Actual error: ${input.actual}`,
      input.test ? `Location: ${input.test}` : "",
      "",
      "Classify this failure and state the single next step that would confirm it.",
    ]
      .filter(Boolean)
      .join("\n"),
  };

  return [system, user];
}

/**
 * Triages one failure with the configured model or transparent local rules.
 * @param input - Observed failure
 * @returns Triage result, or null when explicitly disabled
 */
export async function triageFailure(input: TriageInput): Promise<TriageAttempt> {
  if (!triageEnabled()) return { result: null, reason: triageDisabledReason() };

  if (!aiEnabled()) {
    return {
      result: localTriage(input),
      reason: `${aiUnavailableReason()}; local evidence rules used`,
    };
  }

  const response = await aiComplete(buildMessages(input), { temperature: 0.1, maxTokens: 400 });
  if (!response.ok) {
    return {
      result: localTriage(input),
      reason: `Remote AI unavailable (${response.reason}); local evidence rules used`,
    };
  }

  const parsed = parseJsonLoose<Partial<TriageResult>>(response.text);
  if (!parsed) {
    return {
      result: localTriage(input),
      reason: "AI response did not contain valid JSON; local evidence rules used",
    };
  }

  const categories: TriageCategory[] = [
    "product-defect",
    "test-defect",
    "environment",
    "data",
    "timing",
    "unknown",
  ];
  const category = categories.includes(parsed.category as TriageCategory)
    ? (parsed.category as TriageCategory)
    : "unknown";

  return {
    result: {
      category,
      likelyCause: String(parsed.likelyCause ?? "").slice(0, 400) || "No cause returned.",
      nextStep: String(parsed.nextStep ?? "").slice(0, 400) || "Inspect the captured evidence.",
      confidence: ["high", "medium", "low"].includes(String(parsed.confidence))
        ? (parsed.confidence as TriageResult["confidence"])
        : "low",
      model: response.model,
    },
  };
}

/** One-line rendering used inside a defect record. */
export function formatTriage(triage: TriageResult): string {
  return (
    `[${triage.category}, ${triage.confidence} confidence, ${triage.model}] ` +
    `${triage.likelyCause} Next step: ${triage.nextStep}`
  );
}

/**
 * Publishes a triage reading into the run artifacts, so it is visible in the
 * Playwright HTML report, the Allure report and the console at run time instead
 * of only in the defect file.
 *
 * `check()` records a defect and lets the test pass, so Playwright and Allure
 * would otherwise show a green test with no explanation. This adds:
 *   - a warning annotation (Playwright HTML report, list reporter)
 *   - a run-time console line
 *   - a JSON attachment, which Playwright shows in its HTML report and
 *     allure-playwright republishes into the Allure report
 *
 * Never throws: reporting must not mask or alter the test verdict.
 *
 * @param triage - The model's reading
 * @param testCase - Case ID the reading belongs to
 * @param title - Defect title
 */
export function publishTriage(triage: TriageResult, testCase: string, title: string): void {
  const line = formatTriage(triage);

  try {
    test.info().annotations.push({
      type: "ai-triage",
      description: `${testCase} — ${title}: ${line}`,
    });
  } catch {
    // Annotations are optional outside a running test.
  }

  console.log(`AI TRIAGE ${testCase}: ${line}`);

  // Uses Playwright's own attachment channel rather than the Allure API: it
  // renders in the Playwright HTML report, and allure-playwright forwards it to
  // the Allure report, so one call covers both without coupling to either.
  void test
    .info()
    .attach(`ai-triage — ${testCase}`, {
      body: JSON.stringify({ testCase, title, ...triage }, null, 2),
      contentType: "application/json",
    })
    .catch(() => undefined);
}
