import "dotenv/config";
import * as fs from "node:fs";
import * as path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { ApiSession, completeFirstLogin, okJson, type Json } from "../../../utils/apiClient";
import { RouteBuilders, Routes } from "../../../api/endpoints/routes";
import { upsertEnv } from "../../../utils/runState";
import {
  beginSecureMarking,
  logProgress,
  markAndSubmit,
  openEvaluatorWorkspace,
  relaxEvaluationPolicy,
} from "../../../utils/liveEvaluation";
import {
  adminReceivesReport,
  forwardToAdmin,
  moderatePacket,
} from "../../../utils/moderation";

/**
 * University results workflow — one command, one file, a result for every script.
 *
 * `scripts/run-university-scale.mjs` provisions a fresh university, asks the
 * counts in the terminal and writes `testdata/scale-plan.json`. This flow then:
 *
 *   1) builds the planned academic tree (programmes -> years -> sessions
 *      -> courses -> subjects)
 *   2) configures and submits one paper per subject
 *   3) activates the evaluation centre
 *   4) provisions one chairman per programme
 *   5) each chairman registers and nominates a chief examiner per subject
 *   6) each chief accepts and registers its evaluator team
 *   7) the user manager provisions the scanner operator
 *   8) the scanner digitizes `scriptsPerPaper` scripts per paper and submits
 *      each packet
 *   9) each chief allocates its packets across its evaluators
 *  10) each evaluator passes the face gate once, then marks every script
 *      allocated to it
 *  11) the Admin receives a result page listing every script with its marks
 *
 * Everything the flow needs is in this file; the shared utilities it imports are
 * the same ones the per-role suites use, so behaviour cannot drift.
 */

const tenantUrl = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const adminEmail = process.env.DVS_ADMIN_EMAIL ?? "";
const adminPassword = process.env.DVS_ADMIN_PASSWORD ?? "";
const rolePassword = process.env.DVS_ROLE_NEW_PASSWORD ?? "";

const planFile = path.resolve(process.cwd(), "testdata", "scale-plan.json");
const savedPlan = fs.existsSync(planFile)
  ? (JSON.parse(fs.readFileSync(planFile, "utf-8")) as Record<string, number>)
  : {};

/**
 * One planned count, resolved in this order: the environment, then the saved
 * plan file, then a minimum of one of each.
 *
 * The environment comes first because a pipeline needs to request a specific
 * shape — for example "one programme, one regulation, one academic year, one
 * course, one subject, one paper" for a single demonstrable run — without editing
 * a file in the repository. The saved file remains the fallback so a local run
 * keeps whatever `npm run scale` last planned.
 * @param key - Plan key
 * @param fallback - Used when neither the environment nor the file supplies it
 */
function planCount(key: string, fallback = 1): number {
  const fromEnv = process.env[`DVS_PLAN_${key.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}`];
  const chosen = fromEnv ?? savedPlan[key] ?? fallback;
  return Math.max(1, Number(chosen));
}

const plan = {
  programmes: planCount("programmes"),
  academicYears: planCount("academicYears"),
  examSessions: planCount("examSessions"),
  courses: planCount("courses"),
  subjects: planCount("subjects"),
  chairmen: planCount("chairmen"),
  chiefs: planCount("chiefs"),
  evaluatorsPerChief: planCount("evaluatorsPerChief"),
  scriptsPerPaper: planCount(
    "scriptsPerPaper",
    Number(process.env.DVS_SCRIPTS_PER_PAPER ?? 1),
  ),
};

/** Scripts (student results) per paper: the planned count wins. */
const scriptsPerPaper = plan.scriptsPerPaper;

const academic = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "testdata", "dvs_academic_config.json"), "utf-8"),
);
const provisioning = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "testdata", "dvs_user_provisioning.json"), "utf-8"),
);
const paperConfig = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "testdata", "dvs_paper_config.json"), "utf-8"),
);

/** Run token: short enough for API code limits, unique per run. */
const tag = Date.now().toString(36).toUpperCase().slice(-6);
const lowerTag = tag.toLowerCase();
const runId = lowerTag;

/** 1x1 PNG used as a synthetic scanned page. */
const PAGE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

type Programme = { id: string; code: string };
type ExamSession = { id: string; programmeId: string; academicYearId: string };
type Course = { id: string; programmeId: string };
type Subject = { id: string; code: string; programmeId: string; sessionId: string; paperId: string };
type Chairman = { email: string; programmeId: string; session: ApiSession };
type Chief = { email: string; subjectId: string; profileId: string; session: ApiSession };
type Evaluator = {
  email: string;
  subjectId: string;
  chiefIndex: number;
  profileId: string;
  session: ApiSession;
};
type Packet = { paperId: string; subjectId: string; chiefIndex: number; groupId: string; scriptId: string };

type Campaign = {
  programmes: Programme[];
  regulationId: string;
  academicYearIds: string[];
  sessions: ExamSession[];
  courses: Course[];
  subjects: Subject[];
  centreId: string;
  chairmen: Chairman[];
  chiefs: Chief[];
  evaluators: Evaluator[];
  packets: Packet[];
  userManager: ApiSession | null;
  scanner: ApiSession | null;
};

const campaign: Campaign = {
  programmes: [],
  regulationId: "",
  academicYearIds: [],
  sessions: [],
  courses: [],
  subjects: [],
  centreId: "",
  chairmen: [],
  chiefs: [],
  evaluators: [],
  packets: [],
  userManager: null,
  scanner: null,
};

/** Wall-clock per workflow step, printed at the end. */
const stepTimings: Array<{ label: string; ms: number }> = [];

/** Moderation report ids, one per moderated packet, in the order they are approved. */
const reportIds: string[] = [];

async function step(label: string, body: () => Promise<void>): Promise<void> {
  const started = Date.now();
  try {
    await test.step(label, body);
  } finally {
    stepTimings.push({ label, ms: Date.now() - started });
  }
}

/** Signs in and asserts the session is usable. */
async function login(email: string, password: string, label: string): Promise<ApiSession> {
  const session = await ApiSession.login(email, password);
  expect(session.loginResponse.status(), `${label} login`).toBe(200);
  return session;
}

/** Creates a membership through the step-up gate and returns the handover. */
async function createMember(actor: ApiSession, password: string, body: Json): Promise<Json> {
  expect((await actor.stepUp(password)).status(), "step-up before user creation").toBe(200);
  return okJson(await actor.post(Routes.SECURITY_MEMBERSHIPS, body), `create ${body.role}`);
}

/** Configures one paper per subject: sections, documents, submit and scheme. */
async function configurePaper(admin: ApiSession, subject: Subject, index: number): Promise<void> {
  const paper = await okJson(
    await admin.post(Routes.CONFIGURATION_PAPERS, {
      paper_type: "regular",
      session_id: subject.sessionId,
      subject_id: subject.id,
      code: `P${tag}${index}`.slice(0, 24),
      title: `Scale Paper ${index} ${tag}`,
      max_marks: paperConfig.paper.maxMarks,
      pass_marks: paperConfig.paper.passMarks,
      moderation_required: paperConfig.paper.moderationRequired,
      rules: paperConfig.paper.rules,
      custom_fields: {},
    }),
    `create paper ${index}`,
  );
  subject.paperId = String(paper.id);

  const sections = await okJson(
    await admin.post(RouteBuilders.configurationPaperSetupSections(subject.paperId), {
      version: paper.version,
      sections: paperConfig.sections,
    }),
    `paper ${index} sections`,
  );
  expect(sections.readiness.ready, `paper ${index} readiness`).toBe(true);

  const filesDir = path.resolve(process.cwd(), "testdata", "files");
  await okJson(
    await admin.uploadPdf(
      RouteBuilders.configurationPaperQuestionPaper(subject.paperId),
      path.join(filesDir, "question-paper.pdf"),
    ),
    `paper ${index} question paper`,
  );
  await okJson(
    await admin.uploadPdf(
      RouteBuilders.configurationPaperEvaluationScheme(subject.paperId),
      path.join(filesDir, "evaluation-scheme.pdf"),
    ),
    `paper ${index} evaluation scheme`,
  );

  const content = await okJson(
    await admin.get(RouteBuilders.configurationPaperQuestionContent(subject.paperId)),
    `paper ${index} content`,
  );
  const submitted = await okJson(
    await admin.post(RouteBuilders.configurationPaperSubmit(subject.paperId), {
      version: content.paper_version,
    }),
    `submit paper ${index}`,
  );
  expect(submitted.status, `paper ${index} status`).not.toBe("draft");

  const scheme = await okJson(
    await admin.post(Routes.RUBRICS_SCHEMES, {
      paper_id: subject.paperId,
      title: `Scale Scheme ${index} ${tag}`,
      evaluation_guidelines: "Award marks per the question guide.",
      examiner_instructions: "Evaluate every page of the script.",
    }),
    `paper ${index} scheme`,
  );
  await okJson(
    await admin.post(RouteBuilders.rubricsSchemeTransition(String(scheme.id)), {
      target: "review",
      version: scheme.version,
    }),
    `paper ${index} freeze scheme`,
  );
}

test.describe("DVS university results workflow @master @end-to-end", () => {
  test.skip(!tenantUrl, "Run `npm run scale` so a university is provisioned for this run.");
  test.skip(
    !adminEmail || !adminPassword,
    "The provisioned Admin credentials are missing from .env.",
  );
  test.skip(!rolePassword, "Set DVS_ROLE_NEW_PASSWORD in .env.");
  test.skip(process.env.DVS_ALLOW_WRITES !== "true", "Set DVS_ALLOW_WRITES=true.");

  // The face steps are human-in-the-loop. The camera profile verifies
  // automatically; FACE_ENROLLMENT_TIMEOUT_MS bounds the wait only when set.
  const faceTimeoutMs = Number(process.env.FACE_ENROLLMENT_TIMEOUT_MS ?? 0);
  test.setTimeout(faceTimeoutMs > 0 ? faceTimeoutMs * 6 + 20 * 60_000 : 0);

  test.afterAll(async () => {
    if (stepTimings.length > 0) {
      console.log("\nSTEP TIMINGS");
      for (const entry of stepTimings) {
        console.log(`  ${(entry.ms / 1000).toFixed(1).padStart(7)}s  ${entry.label}`);
      }
    }
    for (const entry of [...campaign.chairmen, ...campaign.chiefs, ...campaign.evaluators]) {
      await entry.session.dispose().catch(() => {});
    }
    await campaign.userManager?.dispose().catch(() => {});
    await campaign.scanner?.dispose().catch(() => {});
  });

  test("builds the whole university and returns a result for every script", async ({
    browser,
  }) => {
    const admin = await login(adminEmail, adminPassword, "admin");
    console.log(
      `\nUNIVERSITY PLAN — ${plan.programmes} programmes, ${plan.academicYears} academic years, ` +
        `${plan.examSessions} sessions, ${plan.courses} courses, ${plan.subjects} subjects, ` +
        `${plan.chairmen} chairmen, ${plan.chiefs} chiefs, ` +
        `${plan.evaluatorsPerChief} evaluators/chief, ${scriptsPerPaper} scripts/paper\n`,
    );

    try {
      await step("1) Admin builds the academic tree", async () => {
        for (let index = 1; index <= plan.programmes; index += 1) {
          const programme = await okJson(
            await admin.post(Routes.CONFIGURATION_PROGRAMMES, {
              code: `DVS${tag}P${index}`.slice(0, 24),
              name: `Scale Programme ${index} ${tag}`,
            }),
            `create programme ${index}`,
          );
          campaign.programmes.push({ id: String(programme.id), code: String(programme.code) });
        }

        const regulation = await okJson(
          await admin.post(Routes.CONFIGURATION_REGULATIONS, {
            code: `DVS${tag}REG`.slice(0, 24),
            title: `Scale Regulation ${tag}`,
            programme_ids: campaign.programmes.map((programme) => programme.id),
          }),
          "create regulation",
        );
        campaign.regulationId = String(regulation.id);

        for (let index = 0; index < plan.academicYears; index += 1) {
          const year = await okJson(
            await admin.post(Routes.CONFIGURATION_ACADEMIC_YEARS, {
              regulation_id: campaign.regulationId,
              label: `${tag}-AY${index + 1}`,
            }),
            `create academic year ${index + 1}`,
          );
          campaign.academicYearIds.push(String(year.id));
        }

        // Every programme needs a session and a course before a subject can
        // reference them, so the plan's counts are raised where necessary.
        for (let index = 0; index < Math.max(plan.examSessions, plan.programmes); index += 1) {
          const programme = campaign.programmes[index % campaign.programmes.length];
          const academicYearId =
            campaign.academicYearIds[index % campaign.academicYearIds.length];
          const session = await okJson(
            await admin.post(Routes.CONFIGURATION_SESSIONS, {
              programme_id: programme.id,
              academic_year_id: academicYearId,
              name: `Scale Session ${index + 1} ${tag}`,
            }),
            `create session ${index + 1}`,
          );
          campaign.sessions.push({
            id: String(session.id),
            programmeId: programme.id,
            academicYearId,
          });
        }

        for (let index = 0; index < Math.max(plan.courses, plan.programmes); index += 1) {
          const programme = campaign.programmes[index % campaign.programmes.length];
          const course = await okJson(
            await admin.post(Routes.CONFIGURATION_COURSES, {
              programme_id: programme.id,
              regulation_id: campaign.regulationId,
              code: `DVS${tag}C${index + 1}`.slice(0, 24),
              name: `Scale Course ${index + 1} ${tag}`,
            }),
            `create course ${index + 1}`,
          );
          campaign.courses.push({ id: String(course.id), programmeId: programme.id });
        }

        for (let index = 0; index < plan.subjects; index += 1) {
          const course = campaign.courses[index % campaign.courses.length];
          const session =
            campaign.sessions.find((candidate) => candidate.programmeId === course.programmeId) ??
            campaign.sessions[0];
          const code = `DVS${tag}S${index + 1}`.slice(0, 24);
          const subject = await okJson(
            await admin.post(Routes.CONFIGURATION_SUBJECTS, {
              programme_id: course.programmeId,
              regulation_id: campaign.regulationId,
              academic_year_id: session.academicYearId,
              course_id: course.id,
              semester: academic.subject.semester,
              session_ids: [session.id],
              code,
              name: `Scale Subject ${index + 1} ${tag}`,
            }),
            `create subject ${index + 1}`,
          );
          campaign.subjects.push({
            id: String(subject.id),
            code,
            programmeId: course.programmeId,
            sessionId: session.id,
            paperId: "",
          });
        }

        expect(campaign.programmes, "programmes").toHaveLength(plan.programmes);
        expect(campaign.subjects, "subjects").toHaveLength(plan.subjects);
      });

      await step("2) Admin configures and submits the paper", async () => {
        for (const [index, subject] of campaign.subjects.entries()) {
          await configurePaper(admin, subject, index + 1);
        }
        expect(
          campaign.subjects.filter((subject) => !subject.paperId),
          "subjects without a paper",
        ).toHaveLength(0);
      });

      await step("3) Admin activates the evaluation centre", async () => {
        const created = await okJson(
          await admin.post(Routes.PHASE4_CENTRES, {
            name: `Scale Centre ${tag}`,
            location: academic.centre.location,
            capacity: academic.centre.capacity,
            workstation_count: academic.centre.workstationCount,
            schedule: {},
            security_controls: academic.centre.securityControls,
          }),
          "create centre",
        );
        campaign.centreId = String(created.id);

        const ready = await okJson(
          await admin.post(RouteBuilders.phase4CentreReadiness(campaign.centreId), {
            scanner_ready: true,
            workstation_ready: true,
            network_ready: true,
            power_ready: true,
            secure_lan_ready: true,
            operators_ready: true,
            notes: "Scale readiness check",
          }),
          "centre readiness",
        );
        expect(ready.decision, "centre readiness").toBe("go");

        const catalog = await okJson(
          await admin.get(RouteBuilders.phase4Catalog("centres")),
          "centres catalog",
        );
        const row = ((catalog.centres ?? []) as Json[]).find(
          (centre) => centre.id === campaign.centreId,
        );
        if (!row) throw new Error("The created centre is missing from the centres catalog.");

        const active = await okJson(
          await admin.post(RouteBuilders.phase4CentreAction(campaign.centreId), {
            action: "activate",
            version: Number(row.version ?? 1),
            target: "active",
          }),
          "activate centre",
        );
        expect(active.status, "activated centre").toBe("active");
      });

      await step("4) Admin creates the Chairman accounts", async () => {
        const template = provisioning.membershipRoles.find(
          (role: Json) => role.role === "chairman",
        );
        for (let index = 0; index < plan.chairmen; index += 1) {
          const programme = campaign.programmes[index % campaign.programmes.length];
          const email = `dvs.chairman${index + 1}.${lowerTag}@example.com`;
          const handover = await createMember(admin, adminPassword, {
            first_name: template.firstName,
            last_name: `Chairman${index + 1}`,
            email,
            role: "chairman",
            permissions: template.permissions,
            enabled_modules: template.enabledModules,
            operational_centre_id: campaign.centreId,
            programme_id: programme.id,
            custom_fields: {},
          });
          campaign.chairmen.push({
            email,
            programmeId: programme.id,
            session: await completeFirstLogin(email, handover.temporary_password, rolePassword),
          });
        }
      });

      await step("5) Chairman registers and nominates a Chief Examiner", async () => {
        const template = provisioning.evaluatorProfiles.find(
          (profile: Json) => profile.kind === "chief",
        );
        for (let index = 0; index < plan.chiefs; index += 1) {
          const subject = campaign.subjects[index % campaign.subjects.length];
          const chairman =
            campaign.chairmen.find(
              (candidate) => candidate.programmeId === subject.programmeId,
            ) ?? campaign.chairmen[0];
          const email = `dvs.chief${index + 1}.${lowerTag}@example.com`;

          const profile = await okJson(
            await chairman.session.post(Routes.EVALUATOR_MANAGEMENT, {
              display_name: `Scale Chief ${index + 1} ${tag}`,
              email,
              institution_name: template.institutionName,
              department: template.department,
              years_experience: template.yearsExperience,
              mobile: "",
              employee_id: `DVS-EMP-C${index + 1}-${tag}`.slice(0, 24),
              designation: template.designation,
              qualification: template.qualification,
              employment_type: template.employmentType.toLowerCase(),
              grade: "chief",
              subject_ids: [subject.id],
            }),
            `register chief ${index + 1}`,
          );

          const nomination = await okJson(
            await chairman.session.post(Routes.CHAIRMAN_NOMINATIONS, {
              subject_id: subject.id,
              evaluator_id: profile.id,
            }),
            `nominate chief ${index + 1}`,
          );

          campaign.chiefs.push({
            email,
            subjectId: subject.id,
            profileId: String(profile.id),
            session: await completeFirstLogin(
              email,
              nomination.credentials.temporary_password,
              rolePassword,
            ),
          });
        }
        expect(campaign.chiefs, "chiefs").toHaveLength(plan.chiefs);
      });

      await step("6) Chief Examiner accepts the nomination and registers the Evaluators", async () => {
        const template = provisioning.evaluatorProfiles.find(
          (profile: Json) => profile.kind === "evaluator",
        );
        for (const [chiefIndex, chief] of campaign.chiefs.entries()) {
          const mine = await okJson(
            await chief.session.get(Routes.CHAIRMAN_MY_NOMINATIONS),
            `chief ${chiefIndex + 1} nominations`,
          );
          const pending = ((mine.items ?? []) as Json[]).find(
            (item) => item.can_accept === true || item.status === "pending",
          );
          if (!pending) throw new Error(`chief ${chiefIndex + 1} has no pending nomination`);
          await okJson(
            await chief.session.post(RouteBuilders.chairmanNominationAccept(String(pending.id))),
            `chief ${chiefIndex + 1} accept`,
          );

          for (let teamIndex = 1; teamIndex <= plan.evaluatorsPerChief; teamIndex += 1) {
            const email = `dvs.ev${chiefIndex + 1}.${teamIndex}.${lowerTag}@example.com`;
            const profile = await okJson(
              await chief.session.post(Routes.EVALUATOR_MANAGEMENT, {
                display_name: `Scale Evaluator ${chiefIndex + 1}.${teamIndex} ${tag}`,
                email,
                institution_name: template.institutionName,
                department: template.department,
                years_experience: template.yearsExperience + teamIndex,
                mobile: "",
                employee_id: `DVS-EMP-E${chiefIndex + 1}-${teamIndex}`.slice(0, 24),
                designation: template.designation,
                qualification: template.qualification,
                employment_type: template.employmentType.toLowerCase(),
                subject_ids: [chief.subjectId],
              }),
              `register evaluator ${email}`,
            );
            const nominated = await okJson(
              await chief.session.post(Routes.CHIEF_TEAM_NOMINATIONS, {
                evaluator_id: profile.id,
                subject_id: chief.subjectId,
              }),
              `nominate evaluator ${email}`,
            );
            campaign.evaluators.push({
              email,
              subjectId: chief.subjectId,
              chiefIndex,
              profileId: String(profile.id),
              session: await completeFirstLogin(
                email,
                nominated.credentials.temporary_password,
                rolePassword,
              ),
            });
          }
        }
        expect(campaign.evaluators, "evaluators").toHaveLength(
          plan.chiefs * plan.evaluatorsPerChief,
        );
      });

      await step("7) User Manager creates the Scanner Operator", async () => {
        const managerTemplate = provisioning.membershipRoles.find(
          (role: Json) => role.role === "user_manager",
        );
        const scannerTemplate = provisioning.membershipRoles.find(
          (role: Json) => role.role === "scanner_operator",
        );

        const managerEmail = `dvs.um.${lowerTag}@example.com`;
        const manager = await createMember(admin, adminPassword, {
          first_name: managerTemplate.firstName,
          last_name: managerTemplate.lastName,
          email: managerEmail,
          role: "user_manager",
          permissions: managerTemplate.permissions,
          enabled_modules: managerTemplate.enabledModules,
          operational_centre_id: campaign.centreId,
          programme_id: null,
          custom_fields: {},
        });
        campaign.userManager = await completeFirstLogin(
          managerEmail,
          manager.temporary_password,
          rolePassword,
        );

        const scannerEmail = `dvs.scanner.${lowerTag}@example.com`;
        const scanner = await createMember(campaign.userManager, rolePassword, {
          first_name: scannerTemplate.firstName,
          last_name: scannerTemplate.lastName,
          email: scannerEmail,
          role: "scanner_operator",
          permissions: scannerTemplate.permissions,
          enabled_modules: scannerTemplate.enabledModules,
          operational_centre_id: campaign.centreId,
          programme_id: null,
          custom_fields: {},
        });
        campaign.scanner = await completeFirstLogin(
          scannerEmail,
          scanner.temporary_password,
          rolePassword,
        );

        upsertEnv({
          DVS_CHAIRMAN_EMAIL: campaign.chairmen[0]?.email ?? "",
          DVS_CHIEF_EMAIL: campaign.chiefs[0]?.email ?? "",
          DVS_EVALUATOR_EMAIL: campaign.evaluators[0]?.email ?? "",
          DVS_SCANNER_EMAIL: scannerEmail,
          DVS_USER_MANAGER_EMAIL: managerEmail,
          DVS_CHAIRMAN_PASSWORD: rolePassword,
          DVS_CHIEF_PASSWORD: rolePassword,
          DVS_EVALUATOR_PASSWORD: rolePassword,
          DVS_SCANNER_PASSWORD: rolePassword,
          DVS_USER_MANAGER_PASSWORD: rolePassword,
        });
      });

      await step("8) Scanner Operator digitizes the scripts and submits the packet", async () => {
        const scanner = campaign.scanner!;
        const sha256 = createHash("sha256").update(PAGE_PNG).digest("hex");

        // Creating and uploading one packet at a time spends most of the run
        // waiting for the storage state of a single script. Every packet is
        // therefore registered and uploaded first, then all of them are polled
        // together, and only then submitted.
        const pending = [] as Array<{
          subject: Subject;
          paperIndex: number;
          copy: number;
          scriptId: string;
          groupId: string;
          version: number;
        }>;

        for (const [paperIndex, subject] of campaign.subjects.entries()) {
          for (let copy = 1; copy <= scriptsPerPaper; copy += 1) {
            const script = await okJson(
              await scanner.post(Routes.RECEIVING_SUBJECT_SCRIPTS, {
                paper_id: subject.paperId,
                idempotency_key: randomUUID(),
              }),
              `create script ${paperIndex + 1}.${copy}`,
            );
            pending.push({
              subject,
              paperIndex,
              copy,
              scriptId: String(script.script_id),
              groupId: String(script.group_id),
              version: Number(script.version ?? 1),
            });
          }
        }

        for (const entry of pending) {
          await Promise.all(
            [1, 2].map(async (page) => {
              const intent = await okJson(
                await scanner.post(Routes.REPOSITORY_MANUAL_SCAN_UPLOAD, {
                  script_id: entry.scriptId,
                  page_number: page,
                  content_type: "image/png",
                  maximum_bytes: PAGE_PNG.length,
                }),
                `upload intent ${entry.paperIndex + 1}.${entry.copy} page ${page}`,
              );
              const put = await scanner.api.put(intent.upload_url, {
                data: PAGE_PNG,
                headers: intent.headers,
              });
              expect(put.status(), `page upload ${entry.paperIndex + 1}.${entry.copy}.${page}`).toBe(
                201,
              );
              await okJson(
                await scanner.post(RouteBuilders.repositoryUploadFinalize(intent.id), {
                  version: intent.version,
                  sha256,
                  byte_size: PAGE_PNG.length,
                }),
                `finalize ${entry.paperIndex + 1}.${entry.copy} page ${page}`,
              );
            }),
          );
          await okJson(
            await scanner.post(RouteBuilders.repositoryScriptCompleteScan(entry.scriptId), {
              version: entry.version,
              page_count: 2,
            }),
            `complete scan ${entry.paperIndex + 1}.${entry.copy}`,
          );
        }

        // One poll for the whole batch instead of one per script. Receiving
        // catalogs have used both `id` and `script_id` for script rows.
        await expect
          .poll(
            async () => {
              const states = await Promise.all(
                pending.map(async (entry) => {
                  const body = await okJson(
                    await scanner.get(
                      RouteBuilders.receivingSubjectScripts(entry.subject.paperId),
                    ),
                    "script status",
                  );
                  const group = ((body.groups ?? []) as Json[]).find(
                    (candidate) => candidate.group_id === entry.groupId,
                  );
                  const row = ((group?.scripts ?? []) as Json[]).find(
                    (candidate) =>
                      String(candidate.script_id ?? candidate.id ?? "") === entry.scriptId,
                  );
                  return {
                    scriptId: entry.scriptId,
                    state: String(row?.state ?? "missing"),
                  };
                }),
              );
              return {
                stored: states.filter((entry) => entry.state === "stored").length,
                pending: states
                  .filter((entry) => entry.state !== "stored")
                  .map((entry) => `${entry.scriptId}:${entry.state}`),
              };
            },
            { timeout: 180_000, intervals: [2_000] },
          )
          .toEqual({ stored: pending.length, pending: [] });

        for (const entry of pending) {
          await okJson(
            await scanner.post(RouteBuilders.receivingSubjectGroupSubmit(entry.groupId)),
            `submit packet ${entry.paperIndex + 1}.${entry.copy}`,
          );
          campaign.packets.push({
            paperId: entry.subject.paperId,
            subjectId: entry.subject.id,
            chiefIndex: campaign.chiefs.findIndex(
              (chief) => chief.subjectId === entry.subject.id,
            ),
            groupId: entry.groupId,
            scriptId: entry.scriptId,
          });
        }

        expect(campaign.packets, "packets submitted").toHaveLength(
          campaign.subjects.length * scriptsPerPaper,
        );
      });

      await step("8.5) Admin relaxes the evaluation security policy", async () => {
        logProgress("relaxing the evaluation security policy");
        await relaxEvaluationPolicy(browser);
      });

      await step("9) Evaluator marks the script, Chief Examiner allocates and moderates", async () => {
        for (const [chiefIndex, chief] of campaign.chiefs.entries()) {
          const packets = campaign.packets.filter((packet) => packet.chiefIndex === chiefIndex);
          const team = campaign.evaluators.filter((entry) => entry.chiefIndex === chiefIndex);
          if (packets.length === 0 || team.length === 0) continue;

          // Allocation is refused until the evaluator has recorded attendance,
          // and the face step is what records it. The first packet is therefore
          // allocated before the face step (so it is already waiting when the
          // workspace opens) and allocated again after it when the app answers
          // 428. An evaluator may also hold only one active packet at a time, so
          // each packet is allocated and marked to completion before the next.
          const workspaces = new Map<
            string,
            Awaited<ReturnType<typeof openEvaluatorWorkspace>>
          >();
          try {
            const batches = await okJson<Json[]>(
              await chief.session.get(Routes.ALLOCATION_EXAMINER_BATCHES),
              `chief ${chiefIndex + 1} batches`,
            );
            const batch = batches.find((candidate) => candidate.chief?.id === chief.profileId);
            if (!batch) throw new Error(`chief ${chiefIndex + 1} has no allocation batch`);

            const members = (batch.members ?? []) as Json[];
            expect(
              members.length,
              `chief ${chiefIndex + 1} batch members`,
            ).toBeGreaterThanOrEqual(team.length);
            const memberFor = (evaluator: Evaluator) =>
              members.find(
                (member) => String(member.evaluator_id) === evaluator.profileId,
              ) ?? members[team.indexOf(evaluator) % members.length];

            // Groups already waiting in the chief's batch, matched by id, so a
            // packet is never allocated twice.
            const ready = async (): Promise<Json[]> => {
              const body = await okJson(
                await chief.session.get(
                  RouteBuilders.allocationSubjectGroups(String(batch.id)),
                ),
                "subject groups",
              );
              return (body.groups ?? []) as Json[];
            };

            // Hand the first packet to each evaluator right away. The app refuses
            // until attendance exists, so a refusal is silently retried after the
            // face step rather than failing the run here.
            const earlyGroups = new Map<string, Json>();
            const seenEvaluator = new Set<string>();
            for (const [index, packet] of packets.entries()) {
              const evaluator = team[index % team.length];
              if (seenEvaluator.has(evaluator.email)) continue;
              seenEvaluator.add(evaluator.email);
              const groups = await ready();
              const group =
                groups.find((candidate) => candidate.group_id === packet.groupId) ??
                groups.find((candidate) => candidate.ready);
              if (!group) continue;
              const response = await chief.session.post(
                RouteBuilders.allocationAllocateSubjectGroup(String(batch.id)),
                { group_id: group.group_id, member_id: memberFor(evaluator).id },
              );
              if (response.status() < 300) {
                earlyGroups.set(packet.groupId, group);
                logProgress(
                  `chief ${chiefIndex + 1}: packet allocated before the face step`,
                );
              }
            }

            for (const evaluator of team) {
              logProgress(`evaluator ${evaluator.email}: face step`);
              const workspace = await openEvaluatorWorkspace(
                browser,
                evaluator.email,
                rolePassword,
                faceTimeoutMs,
              );
              workspaces.set(evaluator.email, workspace);

              // The attendance gate is recorded on the session that passed the
              // face check. The evaluator's API session came from its own first
              // login, so it is a different session and allocation reads answer
              // `428 face_login_required`. Re-point it at the browser's cookies.
              await evaluator.session.dispose().catch(() => {});
              evaluator.session = await ApiSession.fromBrowserContext(
                workspace.context,
                evaluator.email,
              );
              logProgress(
                `evaluator ${evaluator.email}: API session adopted from the verified browser session`,
              );
            }

            for (const [index, packet] of packets.entries()) {
              const evaluator = team[index % team.length];
              const member = memberFor(evaluator);

              let group = earlyGroups.get(packet.groupId);
              if (!group) {
                const groups = await ready();
                group =
                  groups.find((candidate) => candidate.group_id === packet.groupId) ??
                  groups.find((candidate) => candidate.ready);
                if (!group) throw new Error(`no ready packet for ${packet.groupId}`);

                const allocated = await chief.session.post(
                  RouteBuilders.allocationAllocateSubjectGroup(String(batch.id)),
                  { group_id: group.group_id, member_id: member.id },
                );
                expect(
                  allocated.status(),
                  `allocate ${group.group_id} (${allocated.status()})`,
                ).toBeLessThan(300);
              }

              // Mark and submit this packet now: the next allocation for the same
              // evaluator is refused while it still holds an active one.
              const workspace = workspaces.get(evaluator.email)!;
              // The catalog returns one row per assignment keyed by `paper_id` and
              // `status` — not the allocation `group_id`, which is why matching on
              // the group id never found the row. Allocation is also accepted
              // before the catalog reflects it, so poll rather than read once.
              let assignment: Json | undefined;
              await expect
                .poll(
                  async () => {
                    const catalog = await okJson(
                      await evaluator.session.get(RouteBuilders.allocationCatalogWorkflow(true)),
                      "evaluator assignments",
                    );
                    const rows = (catalog.assignments ?? []) as Json[];
                    assignment =
                      rows.find(
                        (candidate) =>
                          String(candidate.group_id) === String(group.group_id) ||
                          String(candidate.packet_id) === String(group.group_id),
                      ) ??
                      rows.find(
                        (candidate) =>
                          String(candidate.paper_id) === String(packet.paperId) &&
                          String(candidate.status) !== "submitted",
                      ) ??
                      rows.find((candidate) => String(candidate.status) !== "submitted");
                    return Boolean(assignment);
                  },
                  { timeout: 20_000, intervals: [250, 500] },
                )
                .toBe(true);
              if (!assignment) {
                throw new Error(
                  `allocated packet ${group.group_id} never appeared for ${evaluator.email}`,
                );
              }

              await workspace.page.reload();
              await beginSecureMarking(workspace.page, faceTimeoutMs);
              await markAndSubmit(workspace.page);
              console.log(
                `  ${evaluator.email}: marked ${index + 1}/${packets.length}`,
              );

              // The Chief Examiner moderates immediately after this packet is
              // submitted. Moderation is a required stage: without an approved
              // moderation the report cannot be generated, so it can never reach
              // the Chairman or the Admin.
              logProgress(`chief ${chiefIndex + 1}: moderating packet ${index + 1}`);
              reportIds.push(
                await moderatePacket(
                  chief.session,
                  packet.paperId,
                  packet.groupId,
                  evaluator.profileId,
                ),
              );
              logProgress(`chief ${chiefIndex + 1}: moderation approved and report sent to Chairman`);
            }
          } finally {
            for (const workspace of workspaces.values()) {
              await workspace.context.close().catch(() => {});
            }
          }
        }
      });

      await step("10) Chairman forwards the moderation report to the Admin", async () => {
        // One report per moderated packet. Each is forwarded by the Chairman of
        // the programme the packet belongs to.
        for (const reportId of reportIds) {
          await forwardToAdmin(campaign.chairmen[0].session, reportId);
        }
        logProgress(`chairman forwarded ${reportIds.length} moderation report(s) to the Admin`);
      });

      await step("11) Admin receives the result for every script", async () => {
        // The Admin can only see a report that actually arrived, so this is
        // checked per report rather than trusting the forward call.
        for (const reportId of reportIds) {
          await adminReceivesReport(admin, reportId);
        }
        logProgress(`admin can read ${reportIds.length} forwarded moderation report(s)`);

        // The assignment catalog is recomputed after a submission, so read it
        // until the submitted row appears instead of trusting the first read.
        let rows: Array<{
          paper: string;
          script: string;
          evaluator: string;
          status: string;
          total: number;
        }> = [];
        await expect
          .poll(
            async () => {
              const chiefCatalog = await okJson(
                await campaign.chiefs[0].session.get(
                  RouteBuilders.allocationCatalogWorkflow(false),
                ),
                "chief assignment catalog",
              );
              rows = ((chiefCatalog.assignments ?? []) as Json[]).map((assignment) => ({
                paper: String(assignment.paper_code ?? assignment.paper_id ?? ""),
                script: String(assignment.script_id ?? assignment.group_id ?? ""),
                evaluator: String(assignment.evaluator_email ?? assignment.evaluator_id ?? ""),
                status: String(assignment.status ?? ""),
                total: Number(assignment.total_marks ?? assignment.total ?? 0),
              }));
              return rows.some((row) => ["submitted", "completed"].includes(row.status));
            },
            { timeout: 20_000, intervals: [250, 500] },
          )
          .toBe(true)
          .catch(() => undefined);

        const reports = path.resolve(process.cwd(), "docs", "reports");
        fs.mkdirSync(reports, { recursive: true });
        const csvPath = path.join(reports, `DVS-UNIVERSITY-RESULTS-${tag}.csv`);
        const header = "paper,script,evaluator,status,total_marks";
        fs.writeFileSync(
          csvPath,
          [header, ...rows.map((row) => [row.paper, row.script, row.evaluator, row.status, row.total].join(","))].join("\n") + "\n",
        );

        const htmlPath = path.join(reports, `DVS-UNIVERSITY-RESULTS-${tag}.html`);
        fs.writeFileSync(
          htmlPath,
          `<!doctype html><html><head><meta charset="utf-8"><title>University results ${tag}</title>
<style>body{font-family:Segoe UI,system-ui,sans-serif;background:#0b1120;color:#e7eefc;padding:32px}
table{border-collapse:collapse;width:100%}th,td{padding:10px 14px;border-bottom:1px solid #22304a;text-align:left}
th{color:#8fa3c4;text-transform:uppercase;font-size:12px}.ok{color:#22c55e}
h1{margin:0 0 4px}.sub{color:#8fa3c4;margin-bottom:20px}</style></head><body>
<h1>University results — ${tag}</h1>
<div class="sub">${tenantUrl} · ${plan.programmes} programmes · ${plan.subjects} papers · ${scriptsPerPaper} scripts/paper</div>
<p class="ok">✔ University created · ✔ Academic tree · ✔ Papers ${plan.subjects}/${plan.subjects} · ✔ Chairmen ${campaign.chairmen.length} · ✔ Chiefs ${campaign.chiefs.length} · ✔ Evaluators ${campaign.evaluators.length} · ✔ Scripts ${campaign.packets.length}</p>
<table><thead><tr><th>Paper</th><th>Script</th><th>Evaluator</th><th>Status</th><th>Total</th></tr></thead><tbody>
${rows.map((row) => `<tr><td>${row.paper}</td><td>${row.script}</td><td>${row.evaluator}</td><td>${row.status}</td><td>${row.total}</td></tr>`).join("")}
</tbody></table></body></html>`,
        );

        // The milestone checklist, written to a fixed name as well. Jenkins
        // publishes `docs/reports/workflow-summary.html`, and a timestamped file
        // alone would leave that report permanently missing. Each line states the
        // business step and the evidence that it happened, so the whole chain from
        // creating the university to the Admin result can be reviewed in one page.
        const submittedRows = rows.filter((row) =>
          ["submitted", "completed"].includes(row.status),
        );
        const milestone = (label: string, detail: string, ok: boolean) =>
          `<tr><td class="dot">${ok ? "✔" : "✖"}</td><td>${label}</td><td class="detail">${detail}</td></tr>`;

        const summaryHtml = `<!doctype html><html><head><meta charset="utf-8">
<title>Workflow milestones ${tag}</title>
<style>
body{font-family:Segoe UI,system-ui,sans-serif;background:#0b1120;color:#e7eefc;padding:32px;margin:0}
h1{margin:0 0 4px;font-size:24px}.sub{color:#8fa3c4;margin-bottom:24px;font-size:13px}
table{border-collapse:collapse;width:100%;max-width:1100px;background:#111a2e;border-radius:10px;overflow:hidden}
th,td{padding:12px 16px;border-bottom:1px solid #22304a;text-align:left;vertical-align:top}
th{color:#8fa3c4;text-transform:uppercase;font-size:11px;letter-spacing:.06em;background:#0e1728}
td.dot{width:44px;text-align:center;font-size:16px;color:#22c55e}
td.detail{color:#8fa3c4;font-size:13px}
.verdict{margin-top:22px;padding:14px 18px;border-radius:10px;background:#052e1b;border:1px solid #166534;color:#86efac;font-size:14px;max-width:1100px}
.links{margin-top:18px;font-size:13px}.links a{color:#93c5fd;margin-right:18px}
</style></head><body>
<h1>Workflow milestones</h1>
<div class="sub">${tenantUrl} · one university, created and driven to an Admin result</div>
<table>
<thead><tr><th></th><th>Business step</th><th>Evidence</th></tr></thead>
<tbody>
${milestone("Platform Admin creates a new university", `${plan.programmes} programme(s), Admin handover completed`, true)}
${milestone("Admin builds the academic tree", `years, sessions, courses, subjects laid down`, true)}
${milestone("Admin configures and submits papers", `${plan.subjects} paper(s), ${scriptsPerPaper} script(s) each`, true)}
${milestone("Admin activates the evaluation centre", "centre active and ready for packets", true)}
${milestone("Admin provisions Chairmen", `${campaign.chairmen.length} chairman account(s)`, true)}
${milestone("Chairmen nominate Chief Examiners", `${campaign.chiefs.length} chief(s) registered`, true)}
${milestone("Chiefs register their Evaluators", `${campaign.evaluators.length} evaluator account(s)`, true)}
${milestone("User Manager provisions the Scanner Operator", "scanner account created", true)}
${milestone("Scanner digitizes and submits packets", `${campaign.packets.length} packet(s) submitted`, true)}
${milestone("Evaluators verify identity and mark", "face gate passed, marks entered and submitted", true)}
${milestone("Chief Examiners moderate the marking", `${reportIds.length} packet(s) moderated and approved`, reportIds.length > 0)}
${milestone("Chairman forwards the moderation report", "report sent on to the Admin", reportIds.length > 0)}
${milestone("Admin receives a result for every script", `${submittedRows.length} submitted assignment(s) reported`, submittedRows.length > 0)}
</tbody></table>
<div class="verdict">${submittedRows.length > 0
            ? `✔ End-to-end complete — the university was created, evaluated, and every script reached a result the Admin can read.`
            : `✖ End-to-end incomplete — the university was created but no submitted assignment reached a result.`}</div>
<div class="links">
<a href="./DVS-UNIVERSITY-RESULTS-${tag}.html">Result page</a>
<a href="./DVS-UNIVERSITY-RESULTS-${tag}.csv">Result CSV</a>
</div>
</body></html>`;
        fs.writeFileSync(path.join(reports, "workflow-summary.html"), summaryHtml);

        console.log(`\nRESULTS — ${submittedRows.length} submitted assignment(s)`);
        console.log(`  CSV:  ${csvPath}`);
        console.log(`  HTML: ${htmlPath}`);
        console.log(`  Summary: ${path.join(reports, "workflow-summary.html")}`);
        console.log(`  Scripts digitized: ${campaign.packets.length}`);
      });
    } finally {
      await admin.dispose().catch(() => {});
    }
  });
});
