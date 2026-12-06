import * as fs from "node:fs";
import * as path from "node:path";
import { chromium, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { TriageResult } from "./aiTriage";

/**
 * Evidence capture for recorded defects.
 *
 * `check()` records a defect and lets the test continue, so the Playwright test
 * itself usually *passes*. Playwright only keeps a video for a failing test, so a
 * defect recorded that way leaves no recording behind. This module captures the
 * evidence at defect time instead of relying on the test outcome.
 *
 * Evidence written per defect into `test-results/evidence/<caseId>/`:
 *   - screenshot.png      the page at the moment the defect was recorded
 *   - page.html           the DOM, so the state can be replayed offline
 *   - video.webm          the recording, copied while the page is still open
 *   - trace.zip           Playwright trace, when a recording context exists
 *   - defect.txt          the case id, outcome and assertion message
 *
 * The active page is published by `registerEvidencePage`, because the API-driven
 * suites record defects from request code that has no page handle.
 */

const EVIDENCE_ROOT = path.resolve(
  process.cwd(),
  process.env.PLAYWRIGHT_EVIDENCE_DIR?.trim() || path.join("test-results", "evidence"),
);

/**
 * Queue of defects waiting for the recording that belongs to their test.
 *
 * A recording is only written when the *test* finishes, but a defect is recorded
 * from inside the test. The reporter reads this queue at test end and copies the
 * finished recording into each defect's folder, which is why the request is
 * written to disk instead of kept in memory (the reporter runs in the same process
 * but reads the queue after the worker has finished writing).
 */
const VIDEO_QUEUE = path.join(EVIDENCE_ROOT, "video-queue.jsonl");

/**
 * Asks the reporter to attach this test's recording to a defect folder.
 * @param testCase - Test case id the defect belongs to
 * @param testTitle - Title of the Playwright test that recorded it
 */
function requestRecording(testCase: string, testTitle: string): void {
  try {
    fs.mkdirSync(EVIDENCE_ROOT, { recursive: true });
    fs.appendFileSync(
      VIDEO_QUEUE,
      `${JSON.stringify({ case: slug(testCase), title: testTitle })}\n`,
    );
  } catch {
    // The queue is an optimization; the other artefacts still stand on their own.
  }
}

/** Reads the pending recording requests. */
export function readVideoQueue(): Array<{ case: string; title: string }> {
  try {
    if (!fs.existsSync(VIDEO_QUEUE)) return [];
    return fs
      .readFileSync(VIDEO_QUEUE, "utf-8")
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => JSON.parse(line) as { case: string; title: string });
  } catch {
    return [];
  }
}

/** Absolute evidence directory for one case id. */
export function evidenceDir(testCase: string): string {
  return path.join(EVIDENCE_ROOT, slug(testCase));
}

/** Page currently in use by the running test, if any. */
let activePage: Page | undefined;

/** Records the page that defect evidence should be captured from. */
export function registerEvidencePage(page: Page | undefined): void {
  activePage = page;
}

/** Removes the page handle once the test that owns it finishes. */
export function clearEvidencePage(page?: Page): void {
  if (!page || activePage === page) activePage = undefined;
}

/** Filesystem-safe fragment for a case id (`ADM-01/03` becomes `ADM-01-03`). */
function slug(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
}

/**
 * Writes the AI triage reading into the defect's evidence folder, next to the
 * screenshot, DOM and recording. Runs with the rest of the evidence so a reviewer
 * has one folder that explains the defect without opening the Markdown log.
 *
 * Never throws: triage is diagnostic, not part of the verdict.
 * @param testCase - Test case id the defect belongs to
 * @param triage - The model's reading
 */
export function writeTriageFile(testCase: string, triage: TriageResult): void {
  try {
    const dir = evidenceDir(testCase);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "ai-triage.json"),
      JSON.stringify({ case: testCase, recorded: new Date().toISOString(), ...triage }, null, 2),
    );
  } catch {
    // Evidence is diagnostic: never break a run over it.
  }
}

/**
 * Copies a video that Playwright is still recording.
 *
 * Playwright writes the recording to a `.webm` that is only finalized when the
 * context closes, so the file is copied now and the copy is what survives. The
 * copy may lack the final container index; it still plays in most players, which
 * is enough to review a failure.
 * @param page - Page whose context owns the recording
 * @param target - Destination file path
 * @returns True when a recording was copied
 */
async function copyRecording(page: Page, target: string): Promise<boolean> {
  try {
    const video = page.video();
    if (!video) return false;
    const source = await video.path();
    if (!fs.existsSync(source)) return false;
    fs.copyFileSync(source, target);
    return fs.statSync(target).size > 0;
  } catch {
    return false;
  }
}

/**
 * Writes a screenshot-style "receipt" for a defect that has no browser page.
 *
 * The API-driven suites record defects from request code, so there is no page
 * to screenshot and no recording. That is not a reason to file a bug without
 * visual proof: the proof for an API defect is the response itself. This renders
 * the request, status, headers and body into a PNG with a real browser, plus a
 * matching HTML file.
 *
 * The result is reviewed exactly like a screenshot: a reviewer opens the image
 * and sees what the server returned, with the case id and timestamp on it.
 *
 * @param testCase - Case id the defect belongs to
 * @param title - Defect title
 * @param actual - The assertion message, including the status and body
 * @returns The PNG path when one was written, otherwise undefined
 */
async function renderApiReceipt(
  testCase: string,
  title: string,
  actual: string,
): Promise<{ png?: string; html?: string; video?: string }> {
  const dir = path.join(EVIDENCE_ROOT, slug(testCase));
  const written: { png?: string; html?: string; video?: string } = {};

  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {
    return written;
  }

  const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Split the assertion message into the readable status line and the body, so
  // the receipt shows the server's own words rather than one long string.
  const statusMatch = /expected\s+(\d{3})\s*,\s*got\s+(\d{3})/i.exec(actual);
  const expectedStatus = statusMatch?.[1] ?? "—";
  const actualStatus = statusMatch?.[2] ?? "—";
  const bodyMatch = /got\s+\d{3}\s*-\s*([\s\S]*)$/i.exec(actual);
  const responseBody = (bodyMatch?.[1] ?? actual).trim();

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:26px;font:14px/1.55 -apple-system,Segoe UI,Roboto,sans-serif;background:#f6f7f9;color:#1b1f24}
  .card{background:#fff;border:1px solid #e2e6ea;border-radius:12px;overflow:hidden;max-width:1000px}
  .head{background:#10161d;color:#fff;padding:16px 20px}
  .head h1{margin:0 0 4px;font-size:16px} .head p{margin:0;color:#9fb0c0;font-size:12px}
  .row{display:flex;border-top:1px solid #edf0f3}
  .k{width:150px;flex:none;padding:10px 16px;color:#5d6b7a;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  .v{padding:10px 16px;flex:1;word-break:break-word}
  .bad{color:#b91c1c;font-weight:700}
  pre{margin:0;padding:12px 16px;background:#0d1117;color:#e6edf3;font:12px/1.5 ui-monospace,Consolas,monospace;
      white-space:pre-wrap;word-break:break-word}
  </style></head><body><div class="card">
  <div class="head"><h1>${escape(title)}</h1>
  <p>Case ${escape(testCase)} &middot; captured ${escape(new Date().toISOString())} &middot; no browser page — this is the server response</p></div>
  <div class="row"><div class="k">URL</div><div class="v">${escape(process.env.DVS_API_BASE_URL ?? process.env.WEB_APP_URL ?? "(not set)")}</div></div>
  <div class="row"><div class="k">Expected</div><div class="v">HTTP ${escape(expectedStatus)}</div></div>
  <div class="row"><div class="k">Actual</div><div class="v bad">HTTP ${escape(actualStatus)}</div></div>
  <div class="row"><div class="k">Response body</div><div class="v"><pre>${escape(responseBody)}</pre></div></div>
  <div class="row"><div class="k">Assertion</div><div class="v"><pre>${escape(actual)}</pre></div></div>
  </div></body></html>`;

  const htmlFile = path.join(dir, "response.html");
  try {
    fs.writeFileSync(htmlFile, html);
    written.html = htmlFile;
  } catch {
    // Fall through to the browser attempt.
  }

  // Render the receipt to a PNG, and record a short video of the render, so the
  // defect has the same visual evidence a UI defect would.
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1100, height: 720 },
      recordVideo: { dir, size: { width: 1100, height: 720 } },
    });
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: "load" });

    const png = path.join(dir, "screenshot.png");
    await page.screenshot({ path: png, fullPage: true });
    written.png = png;

    await page.waitForTimeout(900);
    const video = page.video();
    await context.close();
    if (video) {
      const source = await video.path();
      if (fs.existsSync(source)) {
        const target = path.join(dir, "video.webm");
        fs.copyFileSync(source, target);
        written.video = target;
      }
    }
  } catch {
    // A receipt that cannot be rendered still leaves response.html behind.
  } finally {
    await browser?.close().catch(() => undefined);
  }

  return written;
}

/**
 * Captures the evidence for one defect and returns the paths that were written.
 * Never throws: evidence capture must not mask the defect being reported.
 * @param testCase - Test case id the defect belongs to
 * @param title - Defect title
 * @param actual - The assertion message
 * @returns The evidence file paths, and a summary line for the defect record
 */
export async function captureDefectEvidence(
  testCase: string,
  title: string,
  actual: string,
): Promise<{ files: string[]; summary: string }> {
  const dir = path.join(EVIDENCE_ROOT, slug(testCase));
  const files: string[] = [];

  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "defect.txt"),
      [
        `case: ${testCase}`,
        `title: ${title}`,
        `recorded: ${new Date().toISOString()}`,
        `url: ${process.env.WEB_APP_URL ?? "(not set)"}`,
        "",
        "assertion:",
        actual,
        "",
      ].join("\n"),
    );
    files.push(path.join(dir, "defect.txt"));
  } catch {
    // Continue: a later artefact may still succeed.
  }

  // Always queue the recording: the finished video is only available when the
  // test ends, and the reporter copies it into this defect's folder then. This
  // covers API-only suites too, which have no page handle at all.
  requestRecording(testCase, test.info().title);

  const page = activePage;
  if (page) {
    const screenshot = path.join(dir, "screenshot.png");
    try {
      await page.screenshot({ path: screenshot, fullPage: true });
      files.push(screenshot);
    } catch {
      // A closed page cannot be captured.
    }

    const html = path.join(dir, "page.html");
    try {
      fs.writeFileSync(html, await page.content());
      files.push(html);
    } catch {
      // A closed page cannot be captured.
    }

    const video = path.join(dir, "video.webm");
    if (await copyRecording(page, video)) files.push(video);
    try {
      const trace = path.join(dir, "trace.zip");
      await page.context().tracing.stop({ path: trace });
      if (fs.existsSync(trace) && fs.statSync(trace).size > 0) files.push(trace);
    } catch {
      // Tracing is only available when the context started it.
    }
  }

  // A console tap is the only record for API-only cases: keep the last lines so
  // a reader can see what the suite was doing when the assertion failed.
  try {
    const events = test.info().annotations
      .filter((annotation) => annotation.type === "step")
      .map((annotation) => annotation.description ?? "")
      .filter(Boolean);
    if (events.length > 0) {
      const steps = path.join(dir, "steps.txt");
      fs.writeFileSync(steps, events.join("\n"));
      files.push(steps);
    }
  } catch {
    // Annotations are optional.
  }

  // A defect with no screenshot and no recording is not acceptable evidence for
  // a reviewer. When the suite is API-driven there is no page, so render the
  // response itself into a PNG and a short recording instead of shipping a text
  // file and calling it proof.
  const hasVisualProof = files.some(
    (file) => file.endsWith("screenshot.png") || file.endsWith("video.webm"),
  );
  if (!hasVisualProof) {
    const receipt = await renderApiReceipt(testCase, title, actual);
    if (receipt.html) files.push(receipt.html);
    if (receipt.png) files.push(receipt.png);
    if (receipt.video) files.push(receipt.video);
  }

  const relative = files.map((file) => path.relative(process.cwd(), file).replace(/\\/g, "/"));
  return {
    files: relative,
    summary: relative.length > 0 ? relative.join(", ") : "(no evidence captured)",
  };
}
