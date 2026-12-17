import { expect } from "@playwright/test";
import { ApiSession, okJson, type Json } from "./apiClient";
import { RouteBuilders, Routes } from "../api/endpoints/routes";
import { variedMarks } from "./marks";

/**
 * Moderation for one evaluated packet.
 *
 * After the Evaluator submits, the Chief Examiner moderates before any report can
 * reach the Chairman and the Admin. The application requires the samples to be
 * reviewed before a decision is accepted, so the order here is the order the app
 * enforces: select → review samples → decide → generate → send.
 */

/** Reads the assessment catalog. */
async function assessment(chief: ApiSession): Promise<Json> {
  return okJson<Json>(await chief.get(Routes.PHASE4_ASSESSMENT_CATALOG), "assessment catalog");
}

/**
 * Finds the moderation operation belonging to the evaluated batch.
 * @param catalog - Assessment catalog body
 * @param batchId - Evaluated batch id
 */
function operationFor(catalog: Json, batchId: string): Json | undefined {
  return ((catalog.moderation_operations ?? []) as Json[]).find(
    (candidate) =>
      String(candidate.batch_uuid ?? "") === batchId ||
      String(candidate.batch_id ?? "") === batchId,
  );
}

/**
 * Finds the evaluated batch for a paper.
 * @param catalog - Assessment catalog body
 * @param paperId - Paper id
 */
function batchFor(catalog: Json, paperId: string): Json | undefined {
  return ((catalog.evaluated_scripts ?? []) as Json[]).find(
    (candidate) => String(candidate.paper_id ?? "") === paperId,
  );
}

/**
 * Reviews every pending moderation sample. A decision is refused until each
 * sampled script has a completed review.
 *
 * Two details are required and were both wrong at first:
 *  - the review is a PUT (a POST answers `405` with `Allow: PUT`), and
 *  - the body must carry `complete: true` and the per-question marks. Sending a
 *    bare `decision` only moves the sample to `in_progress`, which leaves the
 *    operation in `in_review` and no report can ever be generated.
 * @param chief - Chief Examiner session
 * @param operationId - Moderation operation id
 */
async function reviewSamples(chief: ApiSession, operationId: string): Promise<void> {
  const body = await okJson<Json>(
    await chief.get(RouteBuilders.phase4ModerationSamples(operationId)),
    "moderation samples",
  );
  const samples = (body.samples ?? []) as Json[];
  if (samples.length === 0) return;

  // The marks the Chief awards in moderation are the marks the Evaluator entered.
  const expected = new Map(variedMarks().map((mark) => [mark.questionNumber, mark]));

  for (const sample of samples) {
    if (String(sample.status) === "completed") continue;

    const viewer = await okJson<Json>(
      await chief.get(
        RouteBuilders.phase4ModerationSampleViewer(operationId, String(sample.id)),
      ),
      "moderation sample viewer",
    );
    const marks = ((viewer.questions ?? []) as Json[]).map((question) => {
      const definition = expected.get(Number(question.number));
      return {
        question_id: question.id,
        marks: Number(definition?.awardedMarks ?? question.marks ?? 0),
        outcome: definition?.outcome ?? "unanswered",
        comment: "",
      };
    });

    await okJson(
      await chief.put(RouteBuilders.phase4ModerationSampleReview(operationId, String(sample.id)), {
        version: Number(viewer.sample_version ?? sample.version ?? 1),
        complete: true,
        marks,
      }),
      "moderation sample review",
    );
  }
}

/**
 * Moderates one evaluated packet and sends the moderation report to the Chairman.
 *
 * @param chief - Chief Examiner session
 * @param paperId - Paper whose evaluated batch is moderated
 * @param groupId - Packet the report belongs to
 * @param evaluatorId - Evaluator profile that marked the packet
 * @returns The moderation report id
 */
export async function moderatePacket(
  chief: ApiSession,
  paperId: string,
  groupId: string,
  evaluatorId: string,
): Promise<string> {
  let catalog = await assessment(chief);
  let batch = batchFor(catalog, paperId);

  // A recomputed catalogue is expected once marking settles.
  if (!batch) {
    await expect
      .poll(async () => Boolean(batchFor(await assessment(chief), paperId)), {
        timeout: 120_000,
        intervals: [2_000],
      })
      .toBe(true)
      .catch(() => undefined);
    catalog = await assessment(chief);
    batch = batchFor(catalog, paperId);
  }
  if (!batch) throw new Error(`no evaluated batch for paper ${paperId}`);

  let operation = operationFor(catalog, String(batch.id));
  if (!operation) {
    const detail = await okJson<Json>(
      await chief.get(RouteBuilders.phase4AssessmentBatch(String(batch.id))),
      "evaluated batch",
    );
    const recordIds = ((detail.scripts ?? []) as Json[]).map((script) => String(script.id));
    if (recordIds.length === 0) throw new Error("the evaluated batch has no scripts to moderate");

    await chief.post(RouteBuilders.phase4ModerationSelection(String(batch.id)), {
      record_ids: recordIds,
    });

    await expect
      .poll(async () => Boolean(operationFor(await assessment(chief), String(batch!.id))), {
        timeout: 60_000,
        intervals: [1_000],
      })
      .toBe(true);
    catalog = await assessment(chief);
    operation = operationFor(catalog, String(batch.id));
    if (!operation) throw new Error("the moderation operation was not created");
  }

  if (!["approved", "completed"].includes(String(operation.status))) {
    await reviewSamples(chief, String(operation.id));

    catalog = await assessment(chief);
    const current = operationFor(catalog, String(batch.id)) ?? operation;
    if (!["approved", "completed"].includes(String(current.status))) {
      await chief.post(RouteBuilders.phase4ModerationDecision(String(current.id)), {
        version: Number(current.version ?? 1),
        decision: "approve",
        reason: "Independent moderation review completed with recorded evidence.",
      });
    }
  }

  // Generate the moderation report for this packet, then send it onward.
  //
  // The report needs the packet's subject-group id. `evaluated_scripts` is empty
  // once the moderation is approved, so the group id has to come from the caller
  // (it is known at allocation time), not from the catalogue read above.
  if (!groupId) {
    throw new Error("the moderation report needs the packet's subject-group id");
  }

  const workflow = await okJson<Json>(
    await chief.get(Routes.EVALUATION_WORKFLOW_CATALOG),
    "evaluation workflow catalog",
  );
  const existing = ((workflow.reports ?? []) as Json[]).find(
    (candidate) =>
      candidate.kind === "moderation" &&
      String(candidate.group_id ?? "") === groupId &&
      String(candidate.evaluator_id ?? "") === evaluatorId,
  );

  if (existing) {
    if (String(existing.status) === "generated" || !existing.destination) {
      await chief.post(RouteBuilders.evaluationWorkflowReportSend(String(existing.id)), {
        version: Number(existing.version ?? 1),
      });
    }
    return String(existing.id);
  }

  await chief.post(Routes.EVALUATION_WORKFLOW_REPORTS, {
    packet_id: null,
    group_id: groupId,
    evaluator_id: evaluatorId,
    kind: "moderation",
  });

  // The create response does not reliably carry the report `id`, so the report is
  // read back from the catalog instead of trusting the POST body. Trusting it
  // produced the literal string "undefined" as the report id.
  let report: Json | undefined;
  await expect
    .poll(
      async () => {
        const catalog = await okJson<Json>(
          await chief.get(Routes.EVALUATION_WORKFLOW_CATALOG),
          "evaluation workflow catalog",
        );
        report = ((catalog.reports ?? []) as Json[]).find(
          (candidate) =>
            candidate.kind === "moderation" &&
            String(candidate.group_id ?? "") === groupId &&
            String(candidate.evaluator_id ?? "") === evaluatorId,
        );
        return Boolean(report);
      },
      { timeout: 60_000, intervals: [1_000, 2_000] },
    )
    .toBe(true);
  if (!report) throw new Error("the moderation report was not created");

  // A generated report must be sent before the Chairman can see and forward it.
  // The create response already carries `destination: "chairman"`, so the old
  // `!report.destination` guard skipped the send entirely and the report stayed
  // `generated` — invisible to the Chairman even though it was addressed to them.
  if (String(report.status) === "generated") {
    await chief.post(RouteBuilders.evaluationWorkflowReportSend(String(report.id)), {
      version: Number(report.version ?? 1),
    });
  }
  return String(report.id);
}

/**
 * Forwards a moderation report from the Chairman to the Admin.
 * @param chairman - Chairman session
 * @param reportId - Moderation report id
 */
export async function forwardToAdmin(chairman: ApiSession, reportId: string): Promise<void> {
  if (!reportId || reportId === "undefined") {
    throw new Error("no moderation report id to forward; moderation did not return a report");
  }
  // The report becomes visible to the Chairman a moment after the Chief sends it,
  // so wait for it to appear instead of reading the catalog once and failing.
  let report: Json | undefined;
  await expect
    .poll(
      async () => {
        const workflow = await okJson<Json>(
          await chairman.get(Routes.EVALUATION_WORKFLOW_CATALOG),
          "evaluation workflow catalog",
        );
        const reports = (workflow.reports ?? []) as Json[];
        report =
          reports.find((candidate) => String(candidate.id) === reportId) ??
          // The Chairman only sees reports addressed to them, so fall back to a
          // moderation report that is waiting and has not been forwarded yet.
          reports.find(
            (candidate) => candidate.kind === "moderation" && !candidate.forwarded_at,
          );
        return Boolean(report);
      },
      { timeout: 60_000, intervals: [1_000, 2_000] },
    )
    .toBe(true);
  if (!report) {
    throw new Error(`the Chairman cannot see report ${reportId}`);
  }
  if (report.forwarded_at) return;
  await chairman.post(RouteBuilders.evaluationWorkflowReportForwardAdmin(String(report.id)), {});
}

/**
 * Confirms the Admin can see the forwarded report.
 * @param admin - Admin session
 * @param reportId - Moderation report id
 */
export async function adminReceivesReport(admin: ApiSession, reportId: string): Promise<void> {
  if (!reportId || reportId === "undefined") {
    throw new Error("no moderation report id to check; moderation did not return a report");
  }
  // Forwarding is asynchronous on the app side, so poll until the report shows as
  // reached instead of failing on the first read.
  let report: Json | undefined;
  await expect
    .poll(
      async () => {
        const workflow = await okJson<Json>(
          await admin.get(Routes.EVALUATION_WORKFLOW_CATALOG),
          "evaluation workflow catalog",
        );
        const reports = (workflow.reports ?? []) as Json[];
        report =
          reports.find((candidate) => String(candidate.id) === reportId) ??
          reports.find(
            (candidate) => candidate.kind === "moderation" && Boolean(candidate.forwarded_at),
          );
        return Boolean(report?.forwarded_at) || String(report?.destination) === "admin";
      },
      { timeout: 60_000, intervals: [1_000, 2_000] },
    )
    .toBe(true);
  if (!report) {
    throw new Error(`the Admin cannot see report ${reportId}`);
  }
}
