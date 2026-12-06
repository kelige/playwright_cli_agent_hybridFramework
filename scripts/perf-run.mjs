#!/usr/bin/env node
/**
 * Load driver for the documented performance cases in
 * docs/testcases/08-performance-stress-load.csv.
 *
 *   npm run perf
 *   npm run perf -- --scenario=baseline
 *   npm run perf -- --scenario=load --concurrency=25 --duration=60
 *
 * It logs in once per virtual user, then hammers read-only endpoints for the
 * configured window, recording every latency. The summary reports p50/p95/p99,
 * throughput and the error rate, compared against the budgets in the CSV
 * (PSL-001 baseline, PSL-002 expected peak: p95 < 500 ms, p99 < 1 s, errors < 1%).
 *
 * Read-only by design: no writes, so it is safe against a live tenant.
 * Output: docs/reports/performance.md and .json.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const args = process.argv.slice(2);
const argOf = (name, fallback) => {
  const found = args.find((a) => a.startsWith(`--${name}=`));
  return found ? found.split("=")[1] : fallback;
};

const scenario = argOf("scenario", "baseline");
const scenarios = {
  // PSL-001: single-user cold/warm start baseline.
  baseline: { concurrency: 1, duration: 10, label: "Baseline (PSL-001)" },
  // PSL-002: expected peak, scaled down for a staging tenant.
  load: { concurrency: 25, duration: 60, label: "Load (PSL-002)" },
  // PSL-004: short spike.
  spike: { concurrency: 50, duration: 20, label: "Spike (PSL-004)" },
  // PSL-003/005: sustained, bounded so a run stays practical.
  stress: { concurrency: 60, duration: 120, label: "Stress (PSL-003)" },
  soak: { concurrency: 10, duration: 300, label: "Soak (PSL-005)" },
};

const preset = scenarios[scenario];
if (!preset) {
  console.error(`Unknown scenario "${scenario}". Use ${Object.keys(scenarios).join(", ")}.`);
  process.exit(2);
}

const concurrency = Number(argOf("concurrency", preset.concurrency));
const durationSec = Number(argOf("duration", preset.duration));
const baseUrl = (process.env.DVS_API_BASE_URL || process.env.WEB_APP_URL || "").replace(/\/+$/, "");
const email = process.env.DVS_ADMIN_EMAIL || "";
const password = process.env.DVS_ADMIN_PASSWORD || "";
// p95/p99 budgets from the CSV. Overridable per environment.
const budgetP95 = Number(process.env.DVS_PERF_P95_MS || 500);
const budgetP99 = Number(process.env.DVS_PERF_P99_MS || 1000);
const budgetErrors = Number(process.env.DVS_PERF_ERROR_RATE || 1);

if (!baseUrl || !email || !password) {
  console.log("Set WEB_APP_URL (or DVS_API_BASE_URL), DVS_ADMIN_EMAIL and DVS_ADMIN_PASSWORD first.");
  process.exit(0);
}
if (!Number.isFinite(concurrency) || concurrency < 1 || !Number.isFinite(durationSec) || durationSec < 1) {
  console.error("--concurrency and --duration must be positive numbers.");
  process.exit(2);
}

const HEADERS = {
  accept: "application/json",
  origin: baseUrl,
  referer: `${baseUrl}/`,
  "content-type": "application/json",
};

/** The read-only endpoints sampled during the run. */
const ENDPOINTS = ["/api/v1/auth/me", "/api/v1/configuration/catalog", "/api/v1/operations/overview"];

/**
 * Logs in and returns the session cookie header value.
 * @returns {Promise<{cookie: string}>} Session cookies
 */
async function login() {
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({
      email,
      password,
      device_id: crypto.randomUUID(),
      device_label: "load-driver",
      platform: "node",
      browser: "perf-run",
    }),
  });
  const cookies = (response.headers.getSetCookie?.() ?? []).map((value) => value.split(";")[0]);
  if (!cookies.length) throw new Error(`Login returned ${response.status} with no session cookie.`);
  return { cookie: cookies.join("; ") };
}

/**
 * Measures one request in milliseconds.
 * @param {string} url - Absolute URL
 * @param {string} cookie - Session cookie header
 * @returns {Promise<{ms: number, ok: boolean}>} Timing and outcome
 */
async function timedGet(url, cookie) {
  const started = performance.now();
  try {
    const response = await fetch(url, { headers: { ...HEADERS, cookie } });
    return { ms: performance.now() - started, ok: response.ok };
  } catch {
    return { ms: performance.now() - started, ok: false };
  }
}

/** Nearest-rank percentile on a sorted array. */
function percentile(sorted, value) {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.ceil((value / 100) * sorted.length) - 1);
  return sorted[Math.max(0, index)];
}

const samples = [];
let errors = 0;
let deadline = 0;

/**
 * Issues read-only requests with the shared session until the deadline.
 * @param {Promise<{cookie: string}>} session - Shared login result
 */
async function virtualUser(session) {
  let cookie;
  try {
    ({ cookie } = await session);
  } catch (error) {
    errors += 1;
    console.error(`Login failed: ${error instanceof Error ? error.message : String(error)}`);
    return;
  }

  let index = 0;
  while (Date.now() < deadline) {
    const route = ENDPOINTS[index++ % ENDPOINTS.length];
    const result = await timedGet(`${baseUrl}${route}`, cookie);
    samples.push(result.ms);
    if (!result.ok) errors += 1;
  }
}

console.log(
  `\n${preset.label}\n  Target: ${baseUrl}\n  Virtual users: ${concurrency}\n  Duration: ${durationSec}s\n` +
    `  Endpoints: ${ENDPOINTS.join(", ")}\n`,
);

// Log in once and share the session. Logging in per user would end the previous
// session on this single account (logout/login is per account, not per device),
// so concurrency would fight itself.
let cookie = "";
try {
  ({ cookie } = await login());
} catch (error) {
  console.error(`Login failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

const startedAt = Date.now();
deadline = startedAt + durationSec * 1000;
await Promise.all(Array.from({ length: concurrency }, () => virtualUser(Promise.resolve({ cookie }))));
const elapsedMs = Date.now() - startedAt;

const sorted = [...samples].sort((a, b) => a - b);
const total = samples.length;
const errorRate = total === 0 ? 100 : (errors / total) * 100;
const summary = {
  scenario,
  label: preset.label,
  target: baseUrl,
  concurrency,
  durationSec,
  elapsedMs,
  requests: total,
  errors,
  errorRate: Number(errorRate.toFixed(2)),
  throughput: Number((total / (elapsedMs / 1000)).toFixed(2)),
  p50: Math.round(percentile(sorted, 50)),
  p95: Math.round(percentile(sorted, 95)),
  p99: Math.round(percentile(sorted, 99)),
  max: Math.round(sorted[sorted.length - 1] ?? 0),
  budget: { p95: budgetP95, p99: budgetP99, errorRate: budgetErrors },
};

const violations = [];
// Latency and error budgets belong to the load-bearing scenarios. A single-user
// baseline only has to complete requests without errors (PSL-001).
const appliesLatencyBudget = scenario !== "baseline";
if (appliesLatencyBudget && summary.p95 > budgetP95) violations.push(`p95 ${summary.p95} ms exceeds ${budgetP95} ms`);
if (appliesLatencyBudget && summary.p99 > budgetP99) violations.push(`p99 ${summary.p99} ms exceeds ${budgetP99} ms`);
if (summary.errorRate > budgetErrors) violations.push(`error rate ${summary.errorRate}% exceeds ${budgetErrors}%`);
if (total === 0) violations.push("No requests completed (PSL-001)");
summary.violations = violations;
summary.passed = violations.length === 0;

const reports = path.join(cwd, "docs", "reports");
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, "performance.json"), JSON.stringify(summary, null, 2));

const markdown = [
  "# Performance run",
  "",
  `- Date: ${new Date().toISOString()}`,
  `- Scenario: ${summary.label} (${scenario})`,
  `- Target: ${summary.target}`,
  `- Virtual users: ${summary.concurrency}, duration ${summary.durationSec}s`,
  `- Requests: ${summary.requests}, throughput ${summary.throughput}/s`,
  "",
  "| Metric | Value | Budget |",
  "| --- | ---: | ---: |",
  `| p50 | ${summary.p50} ms | - |`,
  `| p95 | ${summary.p95} ms | < ${budgetP95} ms |`,
  `| p99 | ${summary.p99} ms | < ${budgetP99} ms |`,
  `| Max | ${summary.max} ms | - |`,
  `| Error rate | ${summary.errorRate}% | < ${budgetErrors}% |`,
  "",
  summary.passed
    ? "**Verdict: within budget.**"
    : `**Verdict: outside budget.**\n\n${violations.map((v) => `- ${v}`).join("\n")}`,
  "",
  "Case map: PSL-001 baseline, PSL-002 expected peak, PSL-003 stress, PSL-004 spike, PSL-005 soak.",
  "PSL-002/003/005 are scaled to the staging tenant; run them against an isolated environment at full volume.",
  "",
].join("\n");
fs.writeFileSync(path.join(reports, "performance.md"), markdown);

console.log(
  `\n  Requests: ${summary.requests} (${summary.throughput}/s)\n` +
    `  p50 ${summary.p50} ms · p95 ${summary.p95} ms · p99 ${summary.p99} ms · max ${summary.max} ms\n` +
    `  Errors: ${summary.errors} (${summary.errorRate}%)\n` +
    (summary.passed ? "  Verdict: within budget\n" : `  Verdict: OUTSIDE BUDGET\n    ${violations.join("\n    ")}\n`) +
    `\n  Report: docs/reports/performance.md\n`,
);

process.exit(summary.passed ? 0 : 1);
