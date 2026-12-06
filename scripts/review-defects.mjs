#!/usr/bin/env node
/**
 * Reviews every defect in BUG_DVS.md and decides whether it is a real
 * application bug, a test problem, an environment problem, or unproven.
 *
 *   node scripts/review-defects.mjs
 *   node scripts/review-defects.mjs --strict
 *
 * Why this exists: the defect log recorded 66 entries, but a large share of
 * them are not application bugs. A blocked network (ERR_NETWORK_ACCESS_DENIED),
 * a rerun that met its own earlier data (409 already accepted), or a locator
 * the test guessed wrong are test or environment problems. Reporting them as
 * product bugs wastes the team's time and destroys trust in the suite.
 *
 * Outputs:
 *   docs/reports/defect-review.md      readable review with plain-English text
 *   docs/reports/defect-review.json    machine-readable verdicts
 *   docs/reports/defect-review.html    a page a non-engineer can read
 *
 * Exit code is 0 unless --strict is passed, which fails when any defect is
 * still unproven.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DEFECT_FILE = path.join(ROOT, "docs", "BUG_DVS.md");
const REPORT_DIR = path.join(ROOT, "docs", "reports");
const strict = process.argv.includes("--strict");

if (!fs.existsSync(DEFECT_FILE)) {
  console.error(`No defect log at ${DEFECT_FILE}`);
  process.exit(1);
}

/**
 * One parsed defect block from the markdown log.
 * @typedef {{
 *   id: string, title: string, date: string, role: string, area: string,
 *   severity: string, testCase: string, environment: string,
 *   reproduce: string, expected: string, actual: string, evidence: string,
 *   status: string
 * }} Defect
 */

/** Parses `### ID — title` blocks and their `- Key: value` lines. */
function parseDefects(markdown) {
  const blocks = [];
  const pattern = /^### (DVS-\S+) — (.+)$/gm;
  const matches = [...markdown.matchAll(pattern)];

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const start = match.index;
    const end = index + 1 < matches.length ? matches[index + 1].index : markdown.length;
    const body = markdown.slice(start, end);

    const field = (label) => {
      const line = new RegExp(`^- ${label}: (.*)$`, "m").exec(body);
      return line ? line[1].trim() : "";
    };

    // Multi-line values (a stack trace under `Actual:`) belong to the previous key.
    const actualMatch = /^- Actual: ([\s\S]*?)(?=^- [A-Z][A-Za-z ]+: |\s*$)/m.exec(body);
    const actual = actualMatch ? actualMatch[1].trim() : field("Actual");

    blocks.push({
      id: match[1],
      title: match[2].trim(),
      date: field("Date"),
      role: field("Role"),
      area: field("Area"),
      severity: field("Severity"),
      testCase: field("Test case"),
      environment: field("Environment"),
      reproduce: field("Reproduce"),
      expected: field("Expected"),
      actual,
      evidence: field("Evidence"),
      status: field("Status"),
    });
  }
  return blocks;
}

/**
 * HTTP status of the response that "Actual" reports, when it reports one.
 * Reads the `got 404`, `Received: 428` and `status 500` shapes the suites use.
 * @param {string} actual
 * @returns {number|null}
 */
function statusIn(actual) {
  const patterns = [/got\s+(\d{3})/i, /received:\s*(\d{3})/i, /status(?:\s+code)?[:\s]+(\d{3})/i, /\b([45]\d\d)\b/];
  for (const pattern of patterns) {
    const match = pattern.exec(actual);
    if (match) return Number(match[1]);
  }
  return null;
}

/**
 * Classifies one defect from its own evidence.
 *
 * Order is deliberate and is the whole point of this script. The repo's own
 * log notes state that a missing step-up answers 428 and an unknown login
 * answers 422 — both test-side expectation errors. Those must be caught before
 * anything that could look like a product bug, or the log fills with false
 * defects that waste the team's time.
 *
 * @param {Defect} defect
 * @returns {{verdict: string, plain: string, basis: string, confidence: string}}
 */
function classify(defect) {
  const evidence = `${defect.title}\n${defect.expected}\n${defect.actual}`.toLowerCase();
  const actual = defect.actual.toLowerCase();
  const status = statusIn(defect.actual);

  // 1. Nothing reached the server. The product was never exercised, so this can
  //    never be an application bug. `connect EACCES` and a bare "got 409/500"
  //    next to it are the same failure: the socket never opened.
  if (
    /err_network_access_denied|err_name_not_resolved|err_connection_refused|err_internet_disconnected|econnrefused|enotfound|getaddrinfo|econnreset|socket hang up|connection was reset|connect eacces|eacces|connect etimedout|etimedout|err_tunnel/.test(
      evidence,
    )
  ) {
    return {
      verdict: "environment",
      plain:
        "The test never reached the application. The connection was refused, reset or blocked by a " +
        "firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — " +
        "re-run once the environment is reachable.",
      basis: "Connection-level failure (DNS, reset, refused, EACCES) before any response.",
      confidence: "high",
    };
  }

  // 2. The application refused because an earlier processing step had not
  //    finished. Correct behaviour on a pipeline; the test did not wait.
  if (
    /must finish|still processing|not (yet )?ready|try again later|in progress|pending.*complete|before submitting/.test(
      evidence,
    ) &&
    /4\d\d/.test(evidence)
  ) {
    return {
      verdict: "test-issue",
      plain:
        "The application refused the action because the previous processing step had not finished yet. " +
        "That is correct behaviour for a pipeline; the test moved on before the work was done. Add a wait " +
        "for the real completion signal instead of a fixed delay.",
      basis: "Application enforced a processing-order precondition the test ignored.",
      confidence: "high",
    };
  }

  // 2. A precondition or semantic refusal. The repo's own notes say 428 means a
  //    missing step-up and 422 a rejected payload shape — the test skipped a
  //    required step, the application behaved correctly.
  if (status === 428) {
    return {
      verdict: "test-issue",
      plain:
        "The server asked the caller to prove identity again before a sensitive action (HTTP 428, " +
        "precondition required). The test jumped straight to the action without performing that step-up. " +
        "The application is protecting the account correctly; the test is missing a step.",
      basis: "HTTP 428 precondition required — no step-up performed by the test.",
      confidence: "high",
    };
  }

  if (status === 422) {
    return {
      verdict: "test-issue",
      plain:
        "The server rejected the request body because a required field was missing or the wrong shape " +
        "(HTTP 422). The test built an incomplete or incorrect request. The application validated it " +
        "correctly, so the fix belongs in the test data, not the product.",
      basis: "HTTP 422 unprocessable entity — incomplete or malformed test request.",
      confidence: "high",
    };
  }

  // 3. Reused state from an earlier run.
  if (
    /already been accepted|already exists|duplicate key|email is already|username is already|taken/.test(
      evidence,
    ) ||
    (status === 409 && /conflict|already/.test(evidence))
  ) {
    return {
      verdict: "test-issue",
      plain:
        "The record was already in that state, because the test re-used data from a previous run instead " +
        "of creating fresh data. The application correctly reported a conflict. Re-running on clean data " +
        "would pass, so this is not a product bug.",
      basis: "Conflict caused by reused test data, not by wrong behaviour.",
      confidence: "high",
    };
  }

  // 4. A referenced record does not exist. Usually the setup step that creates
  //    it did not run, or an earlier test in the chain failed and stopped.
  if (status === 404 || /not found/.test(actual)) {
    return {
      verdict: "test-issue",
      plain:
        "The item the test tried to use was not found. In this suite that almost always means the earlier " +
        "step that creates it did not run, or a previous test in the chain failed first. Confirm the setup " +
        "chain before treating this as a product defect.",
      basis: "404 / not-found on a record the test expects to exist.",
      confidence: "medium",
    };
  }

  // 5. The batch or list came back empty. Same root cause as 4: setup data
  //    missing, so the assertion on a count can never pass.
  if (/expected:\s*>\s*0|received:\s*0\b|got\s*0\b/.test(actual) && /\b0\b/.test(actual)) {
    return {
      verdict: "test-issue",
      plain:
        "The test expected at least one record but the list was empty. The data this check depends on was " +
        "never created, so the assertion cannot pass. This is a setup or test-ordering problem, not proof " +
        "that the screen is broken.",
      basis: "Empty collection where the test expected rows.",
      confidence: "medium",
    };
  }

  // 6. A validation message that names missing setup data. The application is
  //    enforcing its own rules correctly.
  if (
    /does not belong to|must belong|select an active|select a valid|required field|is required|must be selected|missing.*(centre|programme|session|subject|paper)/.test(
      evidence,
    )
  ) {
    return {
      verdict: "test-issue",
      plain:
        "The application rejected the request because the test had not supplied the data that request " +
        "needs — for example a subject that belongs to the chosen exam session, or an active centre. " +
        "The refusal is correct behaviour; the test setup is what needs fixing.",
      basis: "Validation message names a missing or mismatched precondition.",
      confidence: "medium",
    };
  }

  // 7. A 5xx is the server failing on a request it accepted. Genuine defect —
  //    unless the body was malformed by the test (caught by rule 2 above).
  if (status !== null && status >= 500) {
    return {
      verdict: "app-bug",
      plain:
        "The server returned an internal error (HTTP " +
        status +
        ") while handling the request. A well-formed request should never produce this. It is a real " +
        "application defect, and the server log at that timestamp will show the exception.",
      basis: "Server-side 5xx response.",
      confidence: "high",
    };
  }

  // 8. The application accepted something its own rules should refuse.
  if (
    /received:\s*200|got\s+200|accepted|is stored|is created|was created|succeeds/.test(actual) &&
    /should|must|reject|refuse|rejected|refused|invalid|out-of-range|out of range|duplicate/.test(
      evidence,
    )
  ) {
    return {
      verdict: "app-bug",
      plain:
        "The application accepted input that its own rules say should have been refused. This is missing " +
        "or too-weak server-side validation, which is a real defect.",
      basis: "2xx accepted where the documented rule requires a 4xx rejection.",
      confidence: "medium",
    };
  }

  // 9. A modal or overlay blocked the click. Sometimes a real UI bug, often a
  //    test that never dismissed the previous dialog.
  if (/gate is covering|intercepts pointer events|obscured|covered by|blocked by.*(dialog|modal|overlay)/.test(evidence)) {
    return {
      verdict: "needs-verification",
      plain:
        "A dialog or overlay was still covering the control when the test clicked it. This is either a UI " +
        "defect (the overlay never closed) or a test that moved on before the previous step finished. " +
        "The recording shows which.",
      basis: "Pointer intercepted by an overlay.",
      confidence: "low",
    };
  }

  // 10. A locator never resolved.
  if (
    /element\(s\) not found|locator.*not found|waiting for getby|strict mode violation|no element matched/.test(
      evidence,
    )
  ) {
    return {
      verdict: "needs-verification",
      plain:
        "The test waited its full time limit for a control that never appeared. Either the control is " +
        "genuinely missing (an application bug) or the test is looking for the wrong element (a test " +
        "problem). Someone must open the screen and confirm which before this is filed.",
      basis: "Locator never resolved; the captured DOM decides the cause.",
      confidence: "low",
    };
  }

  // 11. A remaining value mismatch with a concrete expected/actual pair.
  if (/expect\(received\)|tobe\(|tobevisible|tobegreaterthan|tobeequal/.test(evidence)) {
    return {
      verdict: "needs-verification",
      plain:
        "The test compared an observed value with the expected one and they differed. This may be a real " +
        "defect or a wrong expectation in the test case. Compare the documented expected result with the " +
        "captured screenshot before deciding.",
      basis: "Assertion mismatch; the documented expectation must be confirmed.",
      confidence: "low",
    };
  }

  // 12. Semantic read of title + outcome, for records whose "Actual" is a bare
  //     value ("workflow paper id", "provisioned centre id") rather than a
  //     sentence. The title names the behaviour the case asserted; the actual
  //     shows only a value, so the mismatch itself is the whole evidence.
  const titleSaysFault =
    /(does not|doesn't|cannot|can't|fails|failed|missing|omits|wrong|differs|exposes|leaks|not selectable|not readable|not rejected|not refused|is accepted|is stored|is readable|can read|sees)/.test(
      defect.title.toLowerCase(),
    );
  if (titleSaysFault) {
    // A bare value with no status code and no phrase means the assertion failed
    // on content, not on reachability. That is a real behavioural difference —
    // but which side is wrong needs the test case's expected result.
    if (!/[a-z]{4,}\s+[a-z]{4,}/.test(actual.trim())) {
      return {
        verdict: "needs-verification",
        plain:
          "The captured result is only a value, so the record does not show what the screen displayed " +
          "versus what the case required. The title claims a specific fault, and that claim needs the " +
          "test case's expected result checked against a fresh screenshot.",
        basis: "Value-only actual; the claim in the title is unconfirmed by the evidence.",
        confidence: "low",
      };
    }
  }

  // 13. A title that states the desired behaviour instead of the fault. These
  //     records cannot be read without the raw evidence.
  if (
    /^(the |a |an )?.*(signs in|has access|is readable|can read|reaches|exposes|revokes|reports|is wrong)/.test(
      defect.title.toLowerCase(),
    )
  ) {
    return {
      verdict: "needs-verification",
      plain:
        "The title states the behaviour that was expected rather than the fault that was observed, so the " +
        "record cannot be understood without the raw log. Rewrite it as what actually went wrong, then " +
        "re-check it against the evidence.",
      basis: "Title states expected behaviour, not the observed failure.",
      confidence: "low",
    };
  }

  return {
    verdict: "needs-verification",
    plain:
      "The captured text does not identify the cause with confidence. Open the attached evidence " +
      "(screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.",
    basis: "No single failure signature matched.",
    confidence: "low",
  };
}

const defects = parseDefects(fs.readFileSync(DEFECT_FILE, "utf-8"));

/**
 * Checks what evidence actually exists on disk for one defect.
 *
 * A defect record cites paths like `test-results/evidence/USM-056/defect.txt`.
 * Those files are captured at defect time and can be deleted by CI cleanup, so
 * a cited path is not proof that the evidence still exists. This checks the
 * filesystem rather than trusting the record.
 *
 * @param {Defect} defect
 * @returns {{hasProof: boolean, found: string[], missing: string[], kind: string}}
 */
function evidenceStatus(defect) {
  const cited = defect.evidence && defect.evidence !== "(none captured)" ? defect.evidence : "";
  const found = [];
  const missing = [];

  /**
   * Adds every file in a folder to the `found` list.
   * @param {string} dir
   */
  const collectFolder = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const file of fs.readdirSync(dir)) {
      const full = path.join(dir, file);
      if (fs.statSync(full).isFile()) {
        found.push(path.relative(ROOT, full).replace(/\\/g, "/"));
      }
    }
  };

  // 1. Evidence explicitly cited in the record.
  if (cited) {
    const paths = cited
      .split(/[;,]/)
      .map((part) => part.trim().replace(/^`|`$/g, ""))
      .filter((part) => part && !/^(see |none|\(none)/i.test(part));

    for (const entry of paths) {
      const token = entry.split(/\s+/)[0];
      if (!token) continue;
      const full = path.resolve(ROOT, token);
      if (fs.existsSync(full)) found.push(token);
      else missing.push(token);
    }
  }

  // 2. The evidence folder itself.
  //
  // The record's `Evidence:` line is written when the defect is first recorded
  // and is never rewritten, so a later run that captures a screenshot leaves
  // the line saying "(none captured)". The folder is the source of truth, so it
  // is checked directly and named after the case group.
  const evidenceRoot = path.resolve(
    ROOT,
    process.env.PLAYWRIGHT_EVIDENCE_DIR?.trim() || path.join("test-results", "evidence"),
  );
  const candidates = new Set([defect.testCase]);
  for (const part of String(defect.testCase).split("/")) candidates.add(part.trim());
  for (const candidate of candidates) {
    const slug = String(candidate).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
    collectFolder(path.join(evidenceRoot, slug));
  }

  // De-duplicate: the cited path and the folder scan can find the same file.
  const uniqueFound = [...new Set(found)];
  const hasProof = uniqueFound.length > 0;

  // A text file is not proof for a reviewer. An accepted bug must have a
  // screenshot or a recording, so the claim can be seen rather than read.
  const hasVisualProof = uniqueFound.some((file) => /\.(png|jpe?g|webm|mp4|zip)$/i.test(file));

  const kind =
    uniqueFound.length === 0
      ? cited || missing.length > 0
        ? "files-missing"
        : "none-cited"
      : hasVisualProof
        ? "visual-present"
        : "text-only";

  return { hasProof, hasVisualProof, found: uniqueFound, missing, kind };
}

const reviewed = defects.map((defect) => {
  const classification = classify(defect);
  const evidence = evidenceStatus(defect);

  // A defect cannot be confirmed as an application bug without VISUAL evidence.
  // A log line or a text file can be pasted by anyone; a screenshot or a
  // recording shows what the server or screen actually did. When that is
  // missing, the honest verdict is "unproven", however convincing the text.
  if (classification.verdict === "app-bug" && !evidence.hasVisualProof) {
    const why = evidence.hasProof
      ? "the cited evidence is text only (no screenshot or recording)"
      : "no evidence was captured";

    return {
      ...defect,
      ...classification,
      verdict: "needs-verification",
      plain:
        "This looks like a real defect, but " +
        why +
        ", so it cannot be confirmed. " +
        classification.plain +
        " Re-run the case so a screenshot or recording is attached before this is filed.",
      basis: `${classification.basis} However: ${why}, so it is unproven.`,
      evidence,
      wouldBeVerdict: classification.verdict,
    };
  }

  return { ...defect, ...classification, evidence };
});

const counts = reviewed.reduce(
  (acc, entry) => {
    acc[entry.verdict] = (acc[entry.verdict] ?? 0) + 1;
    return acc;
  },
  /** @type {Record<string, number>} */ ({}),
);

const evidenceCounts = reviewed.reduce(
  (acc, entry) => {
    acc[entry.evidence.kind] = (acc[entry.evidence.kind] ?? 0) + 1;
    return acc;
  },
  /** @type {Record<string, number>} */ ({}),
);

const LABEL = {
  "app-bug": "Application bug",
  "test-issue": "Test problem (not a bug)",
  environment: "Environment problem (not a bug)",
  "needs-verification": "Unproven — needs review",
};

// ---------------------------------------------------------------- report ----
fs.mkdirSync(REPORT_DIR, { recursive: true });

const md = [
  "# Defect review",
  "",
  `Generated ${new Date().toISOString()} from \`docs/BUG_DVS.md\`.`,
  "",
  "Every defect is checked against its own evidence before it is called a bug. A blocked network, a " +
    "reused record that returned a conflict, or a locator the test guessed wrong is **not** an " +
    "application bug, and filing it as one costs the team real time.",
  "",
  "## Summary",
  "",
  "A defect is only called an application bug when two things are true: the evidence shows the " +
    "application behaved wrongly, **and** the evidence is still on disk. A convincing-sounding " +
    "record with no capture is reported as unproven, not as a bug.",
  "",
  "| Verdict | Count | Meaning |",
  "| --- | ---: | --- |",
  `| Application bug | ${counts["app-bug"] ?? 0} | Confirmed product defect, with evidence |`,
  `| Test problem | ${counts["test-issue"] ?? 0} | The test, its data or its expectation is wrong |`,
  `| Environment | ${counts.environment ?? 0} | Network or service never reached |`,
  `| Needs review | ${counts["needs-verification"] ?? 0} | Unproven: evidence missing, or it cannot decide alone |`,
  "",
  `Total reviewed: **${reviewed.length}**.`,
  "",
  "### Evidence status",
  "",
  "| Evidence | Count | Meaning |",
  "| --- | ---: | --- |",
  `| Visual proof (screenshot / recording) | ${evidenceCounts["visual-present"] ?? 0} | A file that can be seen, not just read |`,
  `| Text only | ${evidenceCounts["text-only"] ?? 0} | A log or text file exists, but nothing visual |`,
  `| Files missing | ${evidenceCounts["files-missing"] ?? 0} | A file was cited but has since been deleted |`,
  `| Nothing cited | ${evidenceCounts["none-cited"] ?? 0} | The record says \`(none captured)\` |`,
  "",
  "**A defect is only accepted as a bug when a screenshot or recording exists.** " +
    "Text files and log lines are supporting material, not proof.",
  "",
];

const appBugs = reviewed.filter((entry) => entry.verdict === "app-bug");
if (appBugs.length === 0) {
  md.push("_None proven from the captured evidence._", "");
} else {
  md.push("| ID | Severity | Role | Case | What is wrong |");
  md.push("| --- | --- | --- | --- | --- |");
  for (const bug of appBugs) {
    md.push(
      `| ${bug.id} | ${bug.severity} | ${bug.role} | ${bug.testCase} | ${bug.plain.replace(/\|/g, "/")} |`,
    );
  }
  md.push("");
}

for (const verdict of ["test-issue", "environment", "needs-verification"]) {
  const group = reviewed.filter((entry) => entry.verdict === verdict);
  md.push(`## ${LABEL[verdict]} (${group.length})`, "");
  if (group.length === 0) {
    md.push("_None._", "");
    continue;
  }
  md.push("| ID | Severity | Role | Case | Reason |");
  md.push("| --- | --- | --- | --- | --- |");
  for (const entry of group) {
    md.push(
      `| ${entry.id} | ${entry.severity} | ${entry.role} | ${entry.testCase} | ${entry.plain.replace(/\|/g, "/")} |`,
    );
  }
  md.push("");
}

md.push("## Every defect in detail", "");
for (const entry of reviewed) {
  const evidenceLine =
    entry.evidence.kind === "visual-present"
      ? `Screenshot / recording present: ${entry.evidence.found.filter((f) => /\.(png|jpe?g|webm|mp4|zip)$/i.test(f)).join(", ")}`
      : entry.evidence.kind === "text-only"
        ? `**Text only — not acceptable proof**: ${entry.evidence.found.join(", ")}`
        : entry.evidence.kind === "files-missing"
          ? `**Missing** — cited but not on disk: ${entry.evidence.missing.join(", ")}`
          : "**None captured** — this record cannot be confirmed without a re-run";

  md.push(
    `### ${entry.id} — ${entry.title}`,
    "",
    `**Verdict: ${LABEL[entry.verdict]}** (confidence: ${entry.confidence})`,
    entry.wouldBeVerdict
      ? `> Would be **${LABEL[entry.wouldBeVerdict]}** if evidence were captured.`
      : "",
    "",
    `**In plain words:** ${entry.plain}`,
    "",
    `- Role: ${entry.role} · Case: ${entry.testCase} · Severity: ${entry.severity}`,
    `- Expected: ${entry.expected || "(not recorded)"}`,
    `- Observed: ${entry.actual.split("\n")[0] || "(not recorded)"}`,
    `- Evidence: ${evidenceLine}`,
    `- Why this verdict: ${entry.basis}`,
    "",
  );
}

fs.writeFileSync(path.join(REPORT_DIR, "defect-review.md"), md.join("\n"));
fs.writeFileSync(
  path.join(REPORT_DIR, "defect-review.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      counts,
      evidenceCounts,
      defects: reviewed.map((entry) => ({
        id: entry.id,
        title: entry.title,
        role: entry.role,
        testCase: entry.testCase,
        severity: entry.severity,
        verdict: entry.verdict,
        confidence: entry.confidence,
        plainEnglish: entry.plain,
        basis: entry.basis,
        evidenceKind: entry.evidence.kind,
        evidenceFound: entry.evidence.found,
        evidenceMissing: entry.evidence.missing,
        wouldBeVerdict: entry.wouldBeVerdict ?? null,
      })),
    },
    null,
    2,
  ),
);

// ------------------------------------------------------------ html report ---
const escape = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const colour = {
  "app-bug": "#b91c1c",
  "test-issue": "#a16207",
  environment: "#6b7280",
  "needs-verification": "#1f5fbf",
};

const section = (verdict) => {
  const group = reviewed.filter((entry) => entry.verdict === verdict);
  const rows = group
    .map(
      (entry) => `<tr>
        <td class="sev">${escape(entry.severity)}</td>
        <td class="id">${escape(entry.id)}</td>
        <td>${escape(entry.role)}<br><span class="muted">${escape(entry.testCase)}</span></td>
        <td><strong>${escape(entry.title)}</strong><br><span class="muted">${escape(entry.plain)}</span></td>
      </tr>`,
    )
    .join("");
  return `<section>
    <h2 style="border-left:5px solid ${colour[verdict]}">${LABEL[verdict]} — ${group.length}</h2>
    <table><tbody>${rows || '<tr><td colspan="4" class="muted">None.</td></tr>'}</tbody></table>
  </section>`;
};

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Defect review</title>
<style>
  body{font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;margin:0;background:#f6f7f9;color:#1b1f24}
  header{background:#10161d;color:#fff;padding:26px 34px}
  header h1{margin:0 0 6px;font-size:22px} header p{margin:0;color:#9fb0c0;font-size:13px}
  .cards{display:flex;gap:12px;padding:22px 34px;flex-wrap:wrap}
  .card{background:#fff;border:1px solid #e2e6ea;border-radius:10px;padding:14px 20px;min-width:130px}
  .card b{display:block;font-size:26px} .card span{color:#5d6b7a;font-size:12px;text-transform:uppercase}
  section{padding:0 34px 26px} h2{font-size:16px;padding-left:12px;margin:22px 0 10px}
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e6ea;border-radius:10px;overflow:hidden}
  td{padding:11px 14px;border-top:1px solid #edf0f3;vertical-align:top;font-size:14px}
  .sev{font-weight:700;color:#b91c1c;white-space:nowrap}
  .id{font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:nowrap;color:#5d6b7a}
  .muted{color:#5d6b7a;font-size:13px}
</style></head><body>
<header><h1>Defect review — is it really a bug?</h1>
<p>Generated ${escape(new Date().toISOString())} · ${reviewed.length} defects checked against their own evidence</p></header>
<div class="cards">
  <div class="card"><b style="color:#b91c1c">${counts["app-bug"] ?? 0}</b><span>Application bugs</span></div>
  <div class="card"><b style="color:#a16207">${counts["test-issue"] ?? 0}</b><span>Test problems</span></div>
  <div class="card"><b style="color:#6b7280">${counts.environment ?? 0}</b><span>Environment</span></div>
  <div class="card"><b style="color:#1f5fbf">${counts["needs-verification"] ?? 0}</b><span>Needs review</span></div>
</div>
${section("app-bug")}${section("test-issue")}${section("environment")}${section("needs-verification")}
</body></html>`;

fs.writeFileSync(path.join(REPORT_DIR, "defect-review.html"), html);

console.log("");
console.log("Defect review");
console.log("-------------");
for (const verdict of ["app-bug", "test-issue", "environment", "needs-verification"]) {
  console.log(`  ${LABEL[verdict].padEnd(30)} ${counts[verdict] ?? 0}`);
}
console.log(`  ${"Total".padEnd(30)} ${reviewed.length}`);
console.log("");
console.log(`Report: docs/reports/defect-review.md`);
console.log(`Page:   docs/reports/defect-review.html`);

if (strict && (counts["needs-verification"] ?? 0) > 0) {
  console.error(`\nFAIL: ${counts["needs-verification"]} defect(s) still unproven. Verify them before filing.`);
  process.exit(1);
}
