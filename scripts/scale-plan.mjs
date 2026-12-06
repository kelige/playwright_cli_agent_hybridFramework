#!/usr/bin/env node
/**
 * Asks the shape of the university before any test data is created.
 *
 *   npm run scale:plan
 *   npm run scale:plan -- --programmes=3 --evaluators=2
 *
 * A university is not one programme with one subject. It runs several
 * programmes, academic years, exam sessions, courses and subjects, and staffs
 * them with chairmen, chief examiners and evaluator teams. Those counts are a
 * decision, so they are asked in the terminal and written to
 * `testdata/scale-plan.json`, which `scripts/run-university-scale.mjs` replays
 * after it provisions the university and `university-scale.spec.ts` consumes.
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { stdin, stdout } from "node:process";
import { pathToFileURL } from "node:url";

export const PLAN_FILE = path.resolve(process.cwd(), "testdata", "scale-plan.json");

/** Questions in the order they are asked, each with its command-line flag. */
export const QUESTIONS = [
  { key: "programmes", flag: "programmes", label: "How many programmes?" },
  { key: "academicYears", flag: "academic-years", label: "How many academic years?" },
  { key: "examSessions", flag: "sessions", label: "How many exam sessions?" },
  { key: "courses", flag: "courses", label: "How many courses?" },
  { key: "subjects", flag: "subjects", label: "How many subjects?" },
  { key: "chairmen", flag: "chairmen", label: "How many chairmen?" },
  { key: "chiefs", flag: "chiefs", label: "How many chief examiners?" },
  {
    key: "evaluatorsPerChief",
    flag: "evaluators",
    label: "How many evaluators per chief examiner?",
  },
  {
    key: "scriptsPerPaper",
    flag: "scripts",
    label: "How many scripts (student results) per paper?",
  },
];

/**
 * Suggests the rest of the university from the number of programmes.
 *
 * One academic year, one exam session, one course and one subject per programme;
 * one chairman per programme; one chief examiner per subject; two evaluators per
 * chief (the smallest usable marking team).
 * @param {number} programmes - Number of programmes
 * @returns {Record<string, number>} Suggested counts
 */
export function planDefaults(programmes) {
  const count = Number.isFinite(programmes) && programmes > 0 ? Math.floor(programmes) : 1;
  return {
    programmes: count,
    academicYears: 1,
    examSessions: count,
    courses: count,
    subjects: count,
    chairmen: count,
    chiefs: count,
    evaluatorsPerChief: 2,
    scriptsPerPaper: 3,
  };
}

/** Validates a positive whole number, falling back to the suggestion. */
function parseCount(value, fallback) {
  if (value === undefined || value === "") return fallback;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 1 || !Number.isInteger(number)) return fallback;
  return number;
}

/** Reads `--flag=value` from the argument list. */
function flagValue(args, flag) {
  const match = args.find((argument) => argument.startsWith(`--${flag}=`));
  return match ? match.split("=").slice(1).join("=") : undefined;
}

/**
 * Asks every count, offering the derived suggestion as the default so pressing
 * Enter accepts it.
 * @param {object} [options] - Options
 * @param {string[]} [options.args] - Command-line arguments with pre-filled counts
 * @param {boolean} [options.assumeYes] - Accept every suggestion without asking
 * @param {boolean} [options.interactive] - Ask on stdin
 * @returns {Promise<Record<string, number>>} Chosen counts
 */
export async function askScalePlan({ args = [], assumeYes = false, interactive = true } = {}) {
  const presetProgrammes = parseCount(flagValue(args, "programmes"), undefined);
  let counts = planDefaults(presetProgrammes ?? 3);
  const ask = interactive && !assumeYes;

  if (ask) {
    // A readline async iterator gives one line per answer, whether the answers
    // are typed in a terminal or arrive on redirected stdin. `readline.question`
    // cannot do the latter, and a raw stream yields whole file chunks.
    const answers = readline.createInterface({ input: stdin, output: stdout, terminal: false });
    const nextLine = answers[Symbol.asyncIterator]();

    try {
      for (const question of QUESTIONS) {
        const preset = parseCount(flagValue(args, question.flag), undefined);
        stdout.write(`${question.label} [${counts[question.key]}]: `);
        const chunk = await nextLine.next();
        const answer = chunk.done ? "" : String(chunk.value).trim();
        counts[question.key] =
          preset !== undefined ? preset : parseCount(answer, counts[question.key]);
      }
    } finally {
      answers.close();
    }
  } else {
    for (const question of QUESTIONS) {
      const preset = parseCount(flagValue(args, question.flag), undefined);
      if (preset !== undefined) counts[question.key] = preset;
      console.log(`${question.label} ${counts[question.key]}   (suggested)`);
    }
  }

  // Every later count is bounded by the records it depends on. A chairman needs
  // a programme, a chief needs a subject, so an impossible answer is clamped
  // rather than left to fail deep inside the provisioning steps.
  counts.academicYears = Math.max(1, counts.academicYears);
  counts.examSessions = Math.max(1, counts.examSessions);
  counts.courses = Math.max(1, counts.courses);
  counts.subjects = Math.max(1, counts.subjects);
  counts.chairmen = Math.max(1, counts.chairmen);
  counts.chiefs = Math.max(1, counts.chiefs);
  counts.evaluatorsPerChief = Math.max(1, counts.evaluatorsPerChief);
  counts.scriptsPerPaper = Math.max(1, counts.scriptsPerPaper);
  return counts;
}

/**
 * Writes the plan so the runner and the spec read the same counts.
 * @param {Record<string, unknown>} plan - Counts plus the tenant under test
 * @returns {string} Absolute path of the written file
 */
export function writeScalePlan(plan) {
  fs.mkdirSync(path.dirname(PLAN_FILE), { recursive: true });
  fs.writeFileSync(
    PLAN_FILE,
    `${JSON.stringify({ createdAt: new Date().toISOString(), ...plan }, null, 2)}\n`,
  );
  return PLAN_FILE;
}

/** Reads the saved plan, or null when the run has not planned a university. */
export function readScalePlan() {
  if (!fs.existsSync(PLAN_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(PLAN_FILE, "utf-8"));
  } catch {
    return null;
  }
}

/** Renders the plan so the operator can see the whole university before it is created. */
export function renderScalePlan(plan) {
  const programmes = plan.programmes;
  const lines = [
    "",
    "University plan",
    "─".repeat(58),
    `  programmes            ${plan.programmes}`,
    `  academic years        ${plan.academicYears}`,
    `  exam sessions         ${plan.examSessions}`,
    `  courses               ${plan.courses}`,
    `  subjects              ${plan.subjects}`,
    `  papers                ${plan.subjects}   (one per subject)`,
    `  chairmen              ${plan.chairmen}`,
    `  chief examiners       ${plan.chiefs}`,
    `  evaluators / chief    ${plan.evaluatorsPerChief}`,
    `  scripts / paper       ${plan.scriptsPerPaper}`,
    "─".repeat(58),
    `  total records         ${
      plan.programmes +
      plan.academicYears +
      plan.examSessions +
      plan.courses +
      plan.subjects +
      plan.chairmen +
      plan.chiefs
    }`,
    `  result scripts        ${plan.subjects * plan.scriptsPerPaper}   (papers x scripts per paper)`,
    `  account handovers     ${
      plan.chairmen + plan.chiefs + plan.chiefs * plan.evaluatorsPerChief + 2
    }   (chairmen, chiefs, evaluators, user manager, scanner)`,
    "",
  ];
  console.log(lines.join("\n"));
}

/** Warns when the plan implies a run longer than a working session. */
export function warnIfLarge(plan) {
  const handovers = plan.chairmen + plan.chiefs + plan.chiefs * plan.evaluatorsPerChief + 2;
  if (handovers > 60) {
    console.log(
      `⚠  ${handovers} accounts must complete a first-login handover. This run will take\n` +
        "   a long time and hits the tenant rate limits. Reduce a count, or accept it.\n",
    );
  }
}

async function main() {
  const args = process.argv.slice(2);
  const assumeYes = args.includes("--yes") || args.includes("-y");
  if (!assumeYes) {
    console.log(
      "\nPlan the university before any record is created.\n" +
        "Press Enter to accept each suggestion.\n",
    );
  }

  const plan = await askScalePlan({ args, assumeYes });
  renderScalePlan(plan);
  warnIfLarge(plan);
  const file = writeScalePlan(plan);
  console.log(`✔ Plan written to ${path.relative(process.cwd(), file)}\n`);
}

const invokedDirectly =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (invokedDirectly) {
  await main();
}
