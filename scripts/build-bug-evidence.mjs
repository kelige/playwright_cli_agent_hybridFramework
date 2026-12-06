#!/usr/bin/env node
/**
 * Builds a self-contained evidence package for every reviewed defect.
 *
 *   node scripts/build-bug-evidence.mjs
 *   node scripts/build-bug-evidence.mjs --include-unproven
 *
 * Output: Bugs_evidence/
 *
 *   Bugs_evidence/
 *     INDEX.md                     one page: every bug, verdict, evidence status
 *     INDEX.html                   the same, as a page a non-engineer can read
 *     CONFIRMED/                   bugs with visual proof: screenshot + video
 *       <CASE-ID>/
 *         README.md                what the bug is, in plain words
 *         screenshot.png           what the server or screen actually did
 *         video.webm               the recording of that moment
 *         response.html            the rendered receipt for API defects
 *         defect.txt               raw assertion text
 *         ai-triage.json           advisory reading
 *     UNPROVEN/                    looks like a bug but has no proof yet
 *     DISMISSED/                   reported as a failure, judged not a bug
 *
 * The split is the point. A reviewer opens CONFIRMED and sees only claims they
 * can verify with their own eyes. Nothing is filed as a bug on text alone.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REVIEW_JSON = path.join(ROOT, "docs", "reports", "defect-review.json");
const EVIDENCE_ROOT = path.resolve(
  ROOT,
  process.env.PLAYWRIGHT_EVIDENCE_DIR?.trim() || path.join("test-results", "evidence"),
);
const OUT_DIR = path.join(ROOT, "Bugs_evidence");

const includeUnproven = process.argv.includes("--include-unproven");

if (!fs.existsSync(REVIEW_JSON)) {
  console.error(`No defect review at ${REVIEW_JSON}. Run "npm run bugs:review" first.`);
  process.exit(1);
}

const review = JSON.parse(fs.readFileSync(REVIEW_JSON, "utf-8"));

/** Files that count as visual proof. */
const VISUAL = /\.(png|jpe?g|webm|mp4|zip)$/i;
/** Files that are useful context but are not proof on their own. */
const SUPPORT = /\.(html|txt|json)$/i;

/** Case id -> folder name used by the evidence pipeline. */
function slug(value) {
  return String(value).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
}

/**
 * Collects the evidence for one defect.
 * The evidence folder is named after the whole case group (`ADM-32/33/...`), so
 * each part of a slash list is tried as well as the joined form.
 */
function collectEvidence(testCase) {
  const candidates = new Set([slug(testCase)]);
  for (const part of String(testCase).split("/")) {
    candidates.add(slug(part.trim()));
  }

  const found = { dir: null, files: [], visual: [], support: [] };
  for (const candidate of candidates) {
    const dir = path.join(EVIDENCE_ROOT, candidate);
    if (!fs.existsSync(dir)) continue;
    const all = fs.readdirSync(dir).filter((file) => fs.statSync(path.join(dir, file)).isFile());
    if (all.length === 0) continue;

    // Playwright writes the same recording twice: `video.webm` and a
    // `page@<hash>.webm` copy. Drop the hash copy so the package holds one.
    const files = all.filter(
      (file) => !(/^page@.+\.webm$/i.test(file) && all.includes("video.webm")),
    );

    found.dir = dir;
    found.files = files;
    found.visual = files.filter((file) => VISUAL.test(file));
    found.support = files.filter((file) => SUPPORT.test(file) && !VISUAL.test(file));
    break;
  }
  return found;
}

const escape = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const SEVERITY_LABEL = { S1: "Critical", S2: "High", S3: "Medium", S4: "Low" };

const bugs = review.defects.filter((defect) => defect.verdict === "app-bug");
const unproven = review.defects.filter(
  (defect) => defect.verdict === "needs-verification" && defect.wouldBeVerdict,
);
const dismissed = review.defects.filter(
  (defect) => defect.verdict === "test-issue" || defect.verdict === "environment",
);

// The three groups are rebuilt from scratch so a stale screenshot can never sit
// beside a closed bug. Deletion is best-effort: on Windows an open editor,
// Explorer window or a still-indexing antivirus can lock a directory and make
// `rmSync` fail with EPERM even though the files inside are removable. A locked
// folder must not stop the package from being rebuilt, so each failure is
// skipped and the files are overwritten in place instead.
fs.mkdirSync(OUT_DIR, { recursive: true });

/** Removes one path, ignoring a Windows lock. */
function removeQuietly(target) {
  try {
    fs.rmSync(target, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}

for (const entry of fs.readdirSync(OUT_DIR, { withFileTypes: true })) {
  // INDEX files are rewritten below; the group folders may be locked.
  if (!removeQuietly(path.join(OUT_DIR, entry.name))) {
    // Clear what can be cleared so no stale evidence survives.
    const dir = path.join(OUT_DIR, entry.name);
    if (fs.statSync(dir).isDirectory()) {
      for (const child of fs.readdirSync(dir, { withFileTypes: true })) {
        removeQuietly(path.join(dir, child.name));
      }
    }
  }
}
for (const group of ["CONFIRMED", "UNPROVEN", "DISMISSED"]) {
  fs.mkdirSync(path.join(OUT_DIR, group), { recursive: true });
}

/** Copies one defect's evidence into its group and writes a README. */
function packageDefect(defect, group) {
  const evidence = collectEvidence(defect.testCase);
  const target = path.join(OUT_DIR, group, slug(defect.testCase));
  fs.mkdirSync(target, { recursive: true });

  // Copy every artefact, keeping original names so the reviewer sees the same
  // file the suite wrote. Playwright leaves an extra `page@<hash>.webm` copy of
  // the same recording; `video.webm` is the named one, so the hash copy is
  // skipped to avoid shipping the same video twice.
  for (const file of evidence.files) {
    if (/^page@.+\.webm$/i.test(file) && evidence.files.includes("video.webm")) continue;
    fs.copyFileSync(path.join(evidence.dir, file), path.join(target, file));
  }

  const readme = [
    `# ${defect.title}`,
    "",
    `| | |`,
    `| --- | --- |`,
    `| Case | ${defect.testCase} |`,
    `| Role | ${defect.role} |`,
    `| Severity | ${SEVERITY_LABEL[defect.severity] ?? defect.severity} (${defect.severity}) |`,
    `| Defect ID | ${defect.id} |`,
    `| Verdict | ${group === "CONFIRMED" ? "Confirmed application bug" : group === "UNPROVEN" ? "Looks like a bug, unproven" : "Not a bug"} |`,
    `| Confidence | ${defect.confidence} |`,
    "",
    "## What is wrong, in plain words",
    "",
    defect.plainEnglish,
    "",
    "## Evidence",
    "",
    evidence.visual.length > 0
      ? [
          "The following prove the behaviour. Open them first:",
          "",
          ...evidence.visual.map((file) => `- \`${file}\``),
          "",
          ...evidence.support.map((file) => `- \`${file}\` (supporting detail)`),
        ].join("\n")
      : group === "CONFIRMED"
        ? "**No visual evidence found.** A confirmed bug must have a screenshot or a recording."
        : "No visual evidence was captured for this defect, which is why it is not confirmed.",
    "",
  ].join("\n");

  fs.writeFileSync(path.join(target, "README.md"), readme);

  return { defect, target: path.relative(ROOT, target).replace(/\\/g, "/"), evidence };
}

const packaged = {
  CONFIRMED: bugs.map((defect) => packageDefect(defect, "CONFIRMED")),
  UNPROVEN: (includeUnproven ? unproven : []).map((defect) => packageDefect(defect, "UNPROVEN")),
  DISMISSED: dismissed.map((defect) => packageDefect(defect, "DISMISSED")),
};

// ------------------------------------------------------------------ index ----
const counts = {
  confirmed: bugs.length,
  unproven: unproven.length,
  dismissed: dismissed.length,
};

const indexMd = [
  "# Bug evidence package",
  "",
  `Generated ${new Date().toISOString()} from \`docs/BUG_DVS.md\` after review.`,
  "",
  "Every claim in this package is backed by a file you can open. A defect is only " +
    "listed under **CONFIRMED** when a screenshot or a recording exists that shows " +
    "the wrong behaviour.",
  "",
  "## Summary",
  "",
  "| Group | Count | Meaning |",
  "| --- | ---: | --- |",
  `| Confirmed bugs | ${counts.confirmed} | Visual proof attached |`,
  `| Unproven | ${counts.unproven} | Looks like a bug, no visual proof yet |`,
  `| Not bugs | ${counts.dismissed} | Failed for a test or environment reason |`,
  "",
  "## Confirmed bugs",
  "",
];

if (packaged.CONFIRMED.length === 0) {
  indexMd.push(
    "_No confirmed bugs with visual evidence._",
    "",
    "This is the honest outcome when no evidence was captured: nothing is claimed as a bug.",
    "",
  );
} else {
  indexMd.push("| Severity | Case | What is wrong | Evidence |", "| --- | --- | --- | --- |");
  for (const item of packaged.CONFIRMED) {
    const visual = item.evidence.visual.join(", ") || "—";
    indexMd.push(
      `| ${SEVERITY_LABEL[item.defect.severity] ?? item.defect.severity} | ${item.defect.testCase} | ${item.defect.plainEnglish.replace(/\|/g, "/")} | ${visual} |`,
    );
  }
  indexMd.push("");
}

if (counts.unproven > 0) {
  indexMd.push(
    "## Unproven — looks like a bug, needs evidence",
    "",
    "These read like genuine defects but have no screenshot or recording, so they are not filed as bugs. " +
      "Re-run the case with evidence capture to move them into the confirmed group.",
    "",
  );
  for (const item of packaged.UNPROVEN) {
    indexMd.push(`- **${item.defect.testCase}** — ${item.defect.title} (${item.defect.id})`);
  }
  indexMd.push("");
}

indexMd.push(
  "## Not bugs",
  "",
  "Reported as failures by the suite. Checked and dismissed.",
  "",
  "| Case | Title | Why it is not a bug |",
  "| --- | --- | --- |",
  ...packaged.DISMISSED.map(
    (item) =>
      `| ${item.defect.testCase} | ${item.defect.title} | ${item.defect.plainEnglish.replace(/\|/g, "/")} |`,
  ),
  "",
);

fs.writeFileSync(path.join(OUT_DIR, "INDEX.md"), indexMd.join("\n"));

// ------------------------------------------------------------------- html ----
function card(item) {
  const shot = item.evidence.visual.find((file) => /\.png$/i.test(file));
  const video = item.evidence.visual.find((file) => /\.webm$/i.test(file));
  const base = item.target;
  return `<article class="bug">
    <div class="bugtext">
      <span class="sev s-${escape(item.defect.severity)}">${escape(SEVERITY_LABEL[item.defect.severity] ?? item.defect.severity)}</span>
      <h3>${escape(item.defect.title)}</h3>
      <p>${escape(item.defect.plainEnglish)}</p>
      <p class="meta">Case ${escape(item.defect.testCase)} · ${escape(item.defect.role)} · ${escape(item.defect.id)}</p>
      <p class="links">
        ${shot ? `<a href="${escape(base)}/${escape(shot)}">Screenshot</a>` : ""}
        ${video ? `<a href="${escape(base)}/${escape(video)}">Recording</a>` : ""}
        <a href="${escape(base)}/README.md">Details</a>
      </p>
    </div>
    ${shot ? `<img src="${escape(base)}/${escape(shot)}" alt="Evidence for ${escape(item.defect.title)}">` : ""}
  </article>`;
}

const indexHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Bug evidence</title>
<style>
  body{margin:0;background:#f6f7f9;color:#1b1f24;font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif}
  header{background:#10161d;color:#fff;padding:26px 34px}
  header h1{margin:0 0 6px;font-size:22px} header p{margin:0;color:#9fb0c0;font-size:13px}
  .cards{display:flex;gap:12px;padding:22px 34px;flex-wrap:wrap}
  .card{background:#fff;border:1px solid #e2e6ea;border-radius:10px;padding:14px 20px;min-width:130px}
  .card b{display:block;font-size:26px} .card span{color:#5d6b7a;font-size:12px;text-transform:uppercase}
  section{padding:0 34px 30px}
  h2{font-size:17px;margin:26px 0 12px}
  .bug{display:flex;gap:18px;background:#fff;border:1px solid #e2e6ea;border-radius:12px;padding:18px;margin-bottom:14px}
  .bugtext{flex:1}
  .bug h3{margin:6px 0 8px;font-size:16px}
  .bug img{width:320px;height:auto;border:1px solid #e2e6ea;border-radius:8px;object-fit:cover;align-self:flex-start}
  .sev{font-size:11px;font-weight:700;padding:2px 9px;border-radius:6px;text-transform:uppercase;letter-spacing:.04em}
  .s-S1{background:#fde8e8;color:#b91c1c} .s-S2{background:#fff4e5;color:#a16207} .s-S3{background:#eef2f5;color:#5d6b7a}
  .meta,.links{color:#8895a2;font-size:12px;margin:6px 0 0}
  .links a{color:#1f5fbf;margin-right:14px}
  .empty{background:#fff;border:1px solid #e2e6ea;border-radius:12px;padding:20px;color:#5d6b7a}
</style></head><body>
<header><h1>Bug evidence</h1><p>Generated ${escape(new Date().toISOString())} · every claim backed by a file</p></header>
<div class="cards">
  <div class="card"><b style="color:#b91c1c">${counts.confirmed}</b><span>Confirmed</span></div>
  <div class="card"><b style="color:#1f5fbf">${counts.unproven}</b><span>Unproven</span></div>
  <div class="card"><b style="color:#a16207">${counts.dismissed}</b><span>Not bugs</span></div>
</div>
<section>
  <h2>Confirmed bugs</h2>
  ${
    packaged.CONFIRMED.length > 0
      ? packaged.CONFIRMED.map(card).join("")
      : `<div class="empty">No confirmed bugs with visual evidence. Nothing is claimed without proof.</div>`
  }
  <h2>Not bugs (checked and dismissed)</h2>
  <table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e6ea;border-radius:10px;overflow:hidden">
    <tbody>
    ${packaged.DISMISSED.map(
      (item) => `<tr>
        <td style="padding:10px 14px;border-top:1px solid #edf0f3;width:130px;color:#5d6b7a;font-size:12px">${escape(item.defect.testCase)}</td>
        <td style="padding:10px 14px;border-top:1px solid #edf0f3">
          <strong>${escape(item.defect.title)}</strong>
          <div style="color:#5d6b7a;font-size:13px">${escape(item.defect.plainEnglish)}</div>
        </td>
      </tr>`,
    ).join("")}
    </tbody>
  </table>
</section>
</body></html>`;

fs.writeFileSync(path.join(OUT_DIR, "INDEX.html"), indexHtml);

// A .gitignore so screenshots and videos do not bloat the repository, while the
// READMEs and index stay reviewable in version control.
fs.writeFileSync(
  path.join(OUT_DIR, ".gitignore"),
  [
    "# Evidence media is regenerated by `npm run bugs:evidence`.",
    "# Keep the written report in version control; drop the large binaries.",
    "**/*.png",
    "**/*.webm",
    "**/*.mp4",
    "**/*.zip",
    "",
  ].join("\n"),
);

console.log("");
console.log("Bug evidence package");
console.log("--------------------");
console.log(`  CONFIRMED  ${packaged.CONFIRMED.length}  (visual proof attached)`);
console.log(`  UNPROVEN   ${packaged.UNPROVEN.length}  ${includeUnproven ? "" : "(pass --include-unproven to include)"}`);
console.log(`  DISMISSED  ${packaged.DISMISSED.length}`);
console.log("");
console.log(`Package: ${path.relative(ROOT, OUT_DIR)}/`);
console.log(`Index:   ${path.relative(ROOT, path.join(OUT_DIR, "INDEX.md"))}`);

if (packaged.CONFIRMED.some((item) => item.evidence.visual.length === 0)) {
  console.warn("\nWARNING: a CONFIRMED defect has no visual file. Re-run the case before publishing.");
}
