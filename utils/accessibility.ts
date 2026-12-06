import { expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { Result } from "axe-core";
import { check } from "./defectLog";

/** One accessibility rule violation, reduced to what a reviewer needs. */
export type AxeFinding = {
  id: string;
  impact: string;
  help: string;
  helpUrl: string;
  nodes: number;
  sample: string;
};

/** Severity mapping: a serious or critical WCAG violation is a product defect. */
function severityFor(impact: string | null | undefined): "S1" | "S2" | "S3" | "S4" {
  switch (impact) {
    case "critical":
      return "S1";
    case "serious":
      return "S2";
    case "moderate":
      return "S3";
    default:
      return "S4";
  }
}

/**
 * Reduces axe results to the fields a defect record needs.
 * @param results - Violations returned by axe
 * @returns One finding per rule
 */
function toFindings(results: Result[]): AxeFinding[] {
  return results.map((result) => ({
    id: result.id,
    impact: result.impact ?? "minor",
    help: result.help,
    helpUrl: result.helpUrl,
    nodes: result.nodes.length,
    sample: String(result.nodes[0]?.target?.[0] ?? result.nodes[0]?.html ?? "").slice(0, 160),
  }));
}

/** Readable one-line summary of every finding. */
export function formatFindings(findings: AxeFinding[]): string {
  return findings
    .map(
      (finding) =>
        `${finding.impact.toUpperCase()} ${finding.id} (${finding.nodes} node${finding.nodes === 1 ? "" : "s"}): ${finding.help} at ${finding.sample}`,
    )
    .join(" | ");
}

/**
 * Runs an axe WCAG 2.1 A/AA scan and records a defect for each violating rule.
 *
 * Uses the framework's `check()` so a violation is written to the defect log
 * instead of aborting the suite, matching how every other case reports.
 *
 * @param page - Page to scan
 * @param testCase - Case ID for the defect record
 * @param context - Role, area and title stem for the record
 * @param testInfo - Optional Playwright test info, used to attach the report
 * @returns True when no violation was found
 */
export async function scanAccessibility(
  page: Page,
  testCase: string,
  context: { role: string; area: string; label: string },
  testInfo?: TestInfo,
): Promise<boolean> {
  const raw = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const findings = toFindings(raw.violations);

  if (testInfo) {
    await testInfo.attach(`axe-${testCase}.json`, {
      body: JSON.stringify(raw.violations, null, 2),
      contentType: "application/json",
    });
  }

  if (findings.length === 0) {
    // Reuse check() so a clean scan is recorded as a pass in the case ledger.
    return check(testCase, { role: context.role, area: context.area, severity: "S3", title: `${context.label} — accessibility`, expected: "No WCAG 2.1 A/AA violations" }, async () => {
      expect(findings, "axe violations").toHaveLength(0);
    });
  }

  const worst = findings
    .map((finding) => severityFor(finding.impact))
    .sort()[0] as "S1" | "S2" | "S3" | "S4";

  return check(
    testCase,
    {
      role: context.role,
      area: context.area,
      severity: worst,
      title: `${context.label} — accessibility violations`,
      expected: "No WCAG 2.1 A/AA violations",
      actual: formatFindings(findings),
    },
    async () => {
      expect(findings, "axe violations").toHaveLength(0);
    },
  );
}
