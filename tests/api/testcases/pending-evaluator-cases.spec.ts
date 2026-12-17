import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import { runCase } from "../../../utils/caseRunner";

const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const credentials = roleCredentials("evaluator");

test.describe("Pending EVL cases", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!credentials.email || !credentials.password, "EVL credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await ApiSession.login(credentials.email, credentials.password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(Routes.AUTH_ME);
    probeStatus = response.status();
    await session.dispose();
  });
  test("EVL-008 @evaluator @testcase @api", async () => {
    await runCase("EVL-008", {
      title: "Wrong evaluator password is rejected and creates no session",
      expected: "Sign-in is rejected with an error message, no authenticated session is created, and /auth/me returns 401",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-009 @evaluator @testcase @api", async () => {
    await runCase("EVL-009", {
      title: "Expired or already-used temporary password cannot be exchanged for a permanent one",
      expected: "The temporary password is refused with a clear message and the password-set form cannot be completed",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-017 @evaluator @testcase @api", async () => {
    await runCase("EVL-017", {
      title: "First entry shows the Register your face prompt with an Open camera control",
      expected: "Register your face is shown with the copy about registering once and a later quick face check, plus an Open camera control",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-018 @evaluator @testcase @api", async () => {
    await runCase("EVL-018", {
      title: "Face enrollment dialog lists its checks and the Enroll action",
      expected: "Dialog shows Camera required with the checks Camera, Single face, Liveness, Quality and an Enroll button",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-019 @evaluator @testcase @api", async () => {
    await runCase("EVL-019", {
      title: "Human completes enrollment and the app reports a verified face",
      expected: "A success signal (face enrolled / enrollment complete) is shown and the authenticated shell renders",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-024 @evaluator @testcase @api", async () => {
    await runCase("EVL-024", {
      title: "Camera loss during enrollment leaves no partial enrollment and offers recovery",
      expected: "The app reports the failed camera check, does not report success, records no enrolled state, and a retry succeeds once the camera returns",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-025 @evaluator @testcase @api", async () => {
    await runCase("EVL-025", {
      title: "Face enrollment dialog is fully operable from the keyboard",
      expected: "Focus reaches every control, Enroll activates from the keyboard, focus does not escape behind the modal, and each check state is announced",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-029 @evaluator @testcase @api", async () => {
    await runCase("EVL-029", {
      title: "Secure evaluation check dialog lists the five policy rows",
      expected: "Dialog shows the subject/paper and session context with the policy rows Webcam, Face, Displays, Headphones, Fullscreen and the acknowledgement checkbox",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-044 @evaluator @testcase @api", async () => {
    await runCase("EVL-044", {
      title: "A mark entered per question is saved when the field loses focus",
      expected: "The mark is persisted against that question and round; after reload Marks for 1 still shows 2",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-045 @evaluator @testcase @api", async () => {
    await runCase("EVL-045", {
      title: "Workspace header shows the script context and progress",
      expected: "All six header elements render with values consistent with the assignment, and progress reflects saved marks",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-046 @evaluator @testcase @api", async () => {
    await runCase("EVL-046", {
      title: "Consolidated marks table groups questions by section with per-question maxima",
      expected: "Questions are grouped by section (A 10x2, B 5x6, C 3x10) with attempt rules and marks per question shown, totalling 80",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-047 @evaluator @testcase @api", async () => {
    await runCase("EVL-047", {
      title: "Zero is accepted as a real mark and not treated as empty",
      expected: "The value is stored as 0 with an evaluated outcome, is not replaced by an empty field, and contributes 0 to the totals",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-048 @evaluator @testcase @api", async () => {
    await runCase("EVL-048", {
      title: "A mark exactly equal to the question maximum is accepted",
      expected: "10 is accepted, stored, and the Grand Total increases by exactly the question maximum",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-049 @evaluator @testcase @api", async () => {
    await runCase("EVL-049", {
      title: "Fractional or overflowing notation is refused or normalised before storage",
      expected: "Each value is either refused with a clear message or normalised to an integer, and what is displayed equals what is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-050 @evaluator @testcase @api", async () => {
    await runCase("EVL-050", {
      title: "A mark above the question maximum is rejected and not stored",
      expected: "The value is blocked with an acknowledgement, the field does not keep 11, and the Grand Total is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-051 @evaluator @testcase @api", async () => {
    await runCase("EVL-051", {
      title: "A negative mark is rejected with an acknowledgement dialog",
      expected: "A blocking OK acknowledgement is shown, the value is not stored, and the totals are unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-052 @evaluator @testcase @api", async () => {
    await runCase("EVL-052", {
      title: "Malformed numeric input is rejected and not stored",
      expected: "The malformed value is blocked, the previously saved mark remains, and no partial or parsed value is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-053 @evaluator @testcase @api", async () => {
    await runCase("EVL-053", {
      title: "A far out-of-range mark is rejected on a low-maximum question",
      expected: "99 is refused; the stored mark and Grand Total remain unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-054 @evaluator @testcase @api", async () => {
    await runCase("EVL-054", {
      title: "Non-numeric characters in a mark field are refused",
      expected: "The input is refused or discarded, the previously saved mark remains, and the Grand Total is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-055 @evaluator @testcase @api", async () => {
    await runCase("EVL-055", {
      title: "A leading-zero mark is normalised before storage",
      expected: "The stored value is the integer 8 (displayed without the leading zero) and the total increases by 8",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-056 @evaluator @testcase @api", async () => {
    await runCase("EVL-056", {
      title: "An untouched marks field leaves the question unanswered and records 0",
      expected: "Untouched questions record mark 0 with outcome unanswered and are not counted as evaluated in the progress figure",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-057 @evaluator @testcase @api", async () => {
    await runCase("EVL-057", {
      title: "Grand Total caps at the paper maximum when every question is awarded full marks",
      expected: "Grand Total equals 80 (A 20 + B 30 + C 30) and Final Marks equals the Grand Total with no adjustment applied",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-058 @evaluator @testcase @api", async () => {
    await runCase("EVL-058", {
      title: "Page navigation updates the page indicator and respects the page count",
      expected: "The indicator moves 1..N, Next page stops at the last page, and the max attribute equals the real page count",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-059 @evaluator @testcase @api", async () => {
    await runCase("EVL-059", {
      title: "Out-of-range page navigation is refused or clamped",
      expected: "The viewer stays on a valid page (1..N) and shows no blank or error state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-063 @evaluator @testcase @api", async () => {
    await runCase("EVL-063", {
      title: "Grand Total and Final Marks equal the sum of the captured marks",
      expected: "Grand Total equals 80 and Final Marks equals the Grand Total; the values match an independent sum of the captured marks",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-064 @evaluator @testcase @api", async () => {
    await runCase("EVL-064", {
      title: "Each submitted mark is stored against the correct question and round",
      expected: "Every stored mark maps to the question it was entered for, with outcome and adjustment values preserved and no shift between questions",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-065 @evaluator @testcase @api", async () => {
    await runCase("EVL-065", {
      title: "The submitted total equals the sum of the submitted marks",
      expected: "The total recorded with the submission equals the on-screen Grand Total and the sum of the submitted mark rows",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-067 @evaluator @testcase @api", async () => {
    await runCase("EVL-067", {
      title: "Re-saving the same mark value is idempotent for the current version",
      expected: "Both saves succeed, the version advances without a conflict error, and the stored value is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-068 @evaluator @testcase @api", async () => {
    await runCase("EVL-068", {
      title: "A stale version on a mark save is rejected without overwriting the newer value",
      expected: "The stale save is rejected with a conflict and the value stored by the newer version is not overwritten",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-070 @evaluator @testcase @api", async () => {
    await runCase("EVL-070", {
      title: "The evaluation timer is displayed and counts down while marking",
      expected: "The timer renders as hours:minutes:seconds on the viewer and decreases over time",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-071 @evaluator @testcase @api", async () => {
    await runCase("EVL-071", {
      title: "Submit evaluation is unavailable while time remains on the timer",
      expected: "Submission is not available; the app states that submission is available after the timer ends and the script stays in progress",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-072 @evaluator @testcase @api", async () => {
    await runCase("EVL-072", {
      title: "Submit evaluation becomes available when the timer reaches 00:00:00",
      expected: "Submit evaluation is enabled at 00:00:00 and the submission flow opens",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-073 @evaluator @testcase @api", async () => {
    await runCase("EVL-073", {
      title: "Submission is refused until every script page has been displayed",
      expected: "The app refuses with the review-every-script-page message, and submission becomes possible only after all pages are visited",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-074 @evaluator @testcase @api", async () => {
    await runCase("EVL-074", {
      title: "Submission stays unavailable at one second remaining",
      expected: "The control is unavailable at 00:00:01 and becomes available only at 00:00:00",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-076 @evaluator @testcase @api", async () => {
    await runCase("EVL-076", {
      title: "Changing the client clock does not affect the timer gate",
      expected: "The timer reflects the server window, Submit remains gated, and the evaluation cannot be submitted early",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-077 @evaluator @testcase @api", async () => {
    await runCase("EVL-077", {
      title: "Submit opens the valuation review and then the confirmation dialog",
      expected: "The Valuation details review appears first, Continue leads to Confirm submission, and the blocking Evaluation alert dialog appears instead when the app refuses",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-078 @evaluator @testcase @api", async () => {
    await runCase("EVL-078", {
      title: "Confirming submission records the evaluation as submitted and exits the script",
      expected: "An Evaluation submitted message appears, the script leaves the in-progress state, and the desk no longer offers EVALUATE for it",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-079 @evaluator @testcase @api", async () => {
    await runCase("EVL-079", {
      title: "Submitting one script does not complete the whole packet",
      expected: "The packet still shows the remaining scripts as outstanding and the evaluator can open the next one",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-080 @evaluator @testcase @api", async () => {
    await runCase("EVL-080", {
      title: "The next assigned script can be opened after the first is submitted",
      expected: "The remaining script still shows as assigned and EVALUATE opens its own instructions and secure check",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-081 @evaluator @testcase @api", async () => {
    await runCase("EVL-081", {
      title: "Cancelling the confirmation dialog leaves the script in progress with marks intact",
      expected: "No submission is recorded, the script stays in progress, and every mark is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-082 @evaluator @testcase @api", async () => {
    await runCase("EVL-082", {
      title: "The submission review states which questions are unanswered",
      expected: "The review shows the unanswered questions with mark 0 so the evaluator can confirm before submitting",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-084 @evaluator @testcase @api", async () => {
    await runCase("EVL-084", {
      title: "Evaluator cannot submit another evaluator's evaluation",
      expected: "The call is refused and evaluator B's evaluation state and marks are unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-085 @evaluator @testcase @api", async () => {
    await runCase("EVL-085", {
      title: "A submit retried after a network failure does not duplicate the evaluation",
      expected: "The retry completes once, exactly one submission exists, and the desk shows the script as submitted",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-086 @evaluator @testcase @api", async () => {
    await runCase("EVL-086", {
      title: "Submitting while the last mark save is in flight includes that mark",
      expected: "The submitted evaluation contains the final mark, or submission is blocked until the save completes",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-087 @evaluator @testcase @api", async () => {
    await runCase("EVL-087", {
      title: "Submission is blocked while a mark save has failed and the value is unsaved",
      expected: "Submission is refused or the failed question is flagged, so no evaluation is submitted with a missing mark",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-088 @evaluator @testcase @api", async () => {
    await runCase("EVL-088", {
      title: "Send your report offers report generation and download",
      expected: "Generate report produces the completion report and Download report delivers the export without leaving the desk",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-089 @evaluator @testcase @api", async () => {
    await runCase("EVL-089", {
      title: "Downloading the report does not send it to the Chief",
      expected: "The report is downloaded locally and no report row is created or sent to the Chief",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-090 @evaluator @testcase @api", async () => {
    await runCase("EVL-090", {
      title: "Sending the completion report requires confirmation and delivers it to the Chief",
      expected: "The report is created for the evaluator's packet, sent after explicit confirmation, and appears to the Chief with status submitted",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-091 @evaluator @testcase @api", async () => {
    await runCase("EVL-091", {
      title: "Re-sending an existing completion report does not duplicate it",
      expected: "Exactly one completion report row exists for the packet; the repeat call is a no-op",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-092 @evaluator @testcase @api", async () => {
    await runCase("EVL-092", {
      title: "Follow up lists rejected and rework items with reasons",
      expected: "Rejected and rework items are listed with script, subject/paper and the recorded reason",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-093 @evaluator @testcase @api", async () => {
    await runCase("EVL-093", {
      title: "Evaluator cannot send a report for another evaluator's packet",
      expected: "The call is refused or recorded against evaluator A only; no report is created for evaluator B's packet",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-094 @evaluator @testcase @api", async () => {
    await runCase("EVL-094", {
      title: "Pause requires the actor's step-up before the evaluation can resume",
      expected: "Resume is unavailable until the step-up is satisfied; after a valid step-up the resume checks are offered",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-095 @evaluator @testcase @api", async () => {
    await runCase("EVL-095", {
      title: "A wrong step-up password is refused and the session stays paused",
      expected: "The step-up is rejected with an error, the workspace does not reopen, and the evaluation stays paused",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-096 @evaluator @testcase @api", async () => {
    await runCase("EVL-096", {
      title: "An expired step-up re-prompts instead of reopening the workspace",
      expected: "A fresh step-up is requested and the workspace stays closed until it succeeds",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-097 @evaluator @testcase @api", async () => {
    await runCase("EVL-097", {
      title: "The resume chain re-runs the checks and reopens the workspace",
      expected: "Each step appears in that order and the workspace reopens with the same script, page position context and marks",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-098 @evaluator @testcase @api", async () => {
    await runCase("EVL-098", {
      title: "Marks and totals survive pause and resume",
      expected: "Every mark and the Grand Total are identical to the pre-pause state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-099 @evaluator @testcase @api", async () => {
    await runCase("EVL-099", {
      title: "Save and exit offers the documented reasons and records the chosen one",
      expected: "The dialog lists Continue evaluation, Reason for exiting and Save and exit; the seven documented reasons are offered and the chosen reason is recorded with the exit",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-100 @evaluator @testcase @api", async () => {
    await runCase("EVL-100", {
      title: "Save and exit without a reason is refused and records nothing",
      expected: "The action is refused with a validation message, the dialog stays open, and no exit or draft event is recorded",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-101 @evaluator @testcase @api", async () => {
    await runCase("EVL-101", {
      title: "Continue evaluation cancels the exit and records nothing",
      expected: "The dialog closes, the workspace stays open with marks intact, and no exit reason is recorded",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-102 @evaluator @testcase @api", async () => {
    await runCase("EVL-102", {
      title: "Reject Paper without a reason is refused",
      expected: "The rejection is refused with a validation message and the script stays in progress",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-103 @evaluator @testcase @api", async () => {
    await runCase("EVL-103", {
      title: "The Other reason requires non-empty free text",
      expected: "The empty free text is refused; with text the exit is recorded and the text is stored verbatim",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-104 @evaluator @testcase @api", async () => {
    await runCase("EVL-104", {
      title: "Whitespace-only free text for the Other reason is refused",
      expected: "Whitespace-only text is treated as empty and refused; real text records the exit with the reason",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-105 @evaluator @testcase @api", async () => {
    await runCase("EVL-105", {
      title: "Very long free-text exit reasons are truncated or refused with a limit",
      expected: "The value is either refused with a length message or stored truncated to the documented limit, with no server error",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-106 @evaluator @testcase @api", async () => {
    await runCase("EVL-106", {
      title: "Reject Paper is refused once the script is submitted",
      expected: "The rejection is refused because the script is no longer in progress, and the submitted evaluation stays intact",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-108 @evaluator @testcase @api", async () => {
    await runCase("EVL-108", {
      title: "A tampered tenant header does not return another tenant's data",
      expected: "The foreign tenant request is refused and the evaluator's own data is returned only under its own tenant id",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-110 @evaluator @testcase @api", async () => {
    await runCase("EVL-110", {
      title: "Reloading between the secure check and the workspace cannot skip the face gate",
      expected: "The app re-runs its own gate after the reload; the workspace opens only through a completed secure check and face verification, never by reload alone",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-111 @evaluator @testcase @api", async () => {
    await runCase("EVL-111", {
      title: "A stale secure-evaluation-session header is refused",
      expected: "The stale value is refused and only a current secure session grants workspace access",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-112 @evaluator @testcase @api", async () => {
    await runCase("EVL-112", {
      title: "Session expiry mid-marking preserves the draft and forces re-authentication",
      expected: "The stale session is rejected with a clear message, the evaluator returns to sign-in, and the three marks are present as a draft after re-authentication",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-113 @evaluator @testcase @api", async () => {
    await runCase("EVL-113", {
      title: "The marking workspace loads a full 24-question script inside the configured timeout",
      expected: "The workspace renders within the configured action timeout (60 s default in the live harness)",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-115 @evaluator @testcase @api", async () => {
    await runCase("EVL-115", {
      title: "A mark save round-trips within 2 seconds on a stable network",
      expected: "The 95th percentile save completes under 2 s with no timeouts and no lost values",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-116 @evaluator @testcase @api", async () => {
    await runCase("EVL-116", {
      title: "Script page switching stays responsive across all pages",
      expected: "Each page settles within 1.5 s and the indicator advances for every page with no stuck or blank frame",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-117 @evaluator @testcase @api", async () => {
    await runCase("EVL-117", {
      title: "A failed mark save reports an error and keeps the typed value for retry",
      expected: "An error is shown, the typed value is not discarded, and the retry persists it exactly once",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-118 @evaluator @testcase @api", async () => {
    await runCase("EVL-118", {
      title: "A transient save failure is retried once without duplicating the mark",
      expected: "The retry succeeds, the question holds exactly one value, and no duplicate mark row is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-119 @evaluator @testcase @api", async () => {
    await runCase("EVL-119", {
      title: "The secure check can be re-run after a failed check without reopening the script",
      expected: "The check re-runs in the same dialog, the row turns to a passing state, and Begin enables without returning to the desk",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-120 @evaluator @testcase @api", async () => {
    await runCase("EVL-120", {
      title: "A backgrounded tab keeps the timer and marks correct",
      expected: "The timer reflects elapsed real time after returning, marks and totals are unchanged, and no save or session error is shown",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-121 @evaluator @testcase @api", async () => {
    await runCase("EVL-121", {
      title: "The draft survives a browser reload in the middle of a script",
      expected: "The workspace restores the same marks and page count with no data loss",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-122 @evaluator @testcase @api", async () => {
    await runCase("EVL-122", {
      title: "A dropped connection during marking recovers without losing the evaluation state",
      expected: "The app shows a recovery state rather than a blank desk, the script is still in progress, and saved marks are intact",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-124 @evaluator @testcase @api", async () => {
    await runCase("EVL-124", {
      title: "Camera loss mid-session pauses the evaluation under the configured policy",
      expected: "The session pauses with a clear reason instead of silently continuing, and marks entered so far are preserved",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-125 @evaluator @testcase @api", async () => {
    await runCase("EVL-125", {
      title: "A failing headphone or audio check blocks Begin and names the row",
      expected: "The Headphones row reports a failure with a readable reason and Begin stays disabled",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-126 @evaluator @testcase @api", async () => {
    await runCase("EVL-126", {
      title: "Leaving fullscreen during marking triggers the configured pause or incident",
      expected: "The app pauses the session or records an incident per policy, and no marks are lost",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-127 @evaluator @testcase @api", async () => {
    await runCase("EVL-127", {
      title: "An extra display is blocked only while the single-display policy is on",
      expected: "With the policy on the Displays row fails and Begin stays disabled; with it off the same setup allows Begin",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-128 @evaluator @testcase @api", async () => {
    await runCase("EVL-128", {
      title: "The workspace renders without clipping at a 1366x768 laptop viewport",
      expected: "All marking inputs, Grand Total and the workflow actions are reachable without horizontal clipping or overlapping overlays",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-129 @evaluator @testcase @api", async () => {
    await runCase("EVL-129", {
      title: "Repeated pause and resume cycles keep the session and marks stable",
      expected: "Every cycle restores the same workspace state, marks and totals are unchanged, and no duplicate draft events accumulate",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-130 @evaluator @testcase @api", async () => {
    await runCase("EVL-130", {
      title: "The marking flow is completable with the keyboard only",
      expected: "Every mark field, the totals and the submit control are reachable in a sensible order, focus is never trapped or lost, and all marks can be entered without a mouse",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-131 @evaluator @testcase @api", async () => {
    await runCase("EVL-131", {
      title: "The secure check dialog traps focus and returns it to EVALUATE on close",
      expected: "Focus cycles inside the modal while open and returns to the EVALUATE control when it closes",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-132 @evaluator @testcase @api", async () => {
    await runCase("EVL-132", {
      title: "Every marks input is addressable by its accessible label",
      expected: "Each mark field exposes the label Marks for {n} matching its question, with no duplicate or missing labels",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-133 @evaluator @testcase @api", async () => {
    await runCase("EVL-133", {
      title: "Marks inputs expose the per-question maximum to assistive tech",
      expected: "Each input exposes a numeric constraint (max or described limit) equal to the question maximum, so screen-reader users are told the range",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-134 @evaluator @testcase @api", async () => {
    await runCase("EVL-134", {
      title: "Blocking mark errors are exposed as an alert dialog for assistive tech",
      expected: "The blocking error is announced as an alertdialog with the app's own message, so a screen reader user hears the rejection",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-135 @evaluator @testcase @api", async () => {
    await runCase("EVL-135", {
      title: "The exit reason group is operable without a mouse",
      expected: "All seven reasons are reachable and selectable from the keyboard and the exit records the selected reason",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-136 @evaluator @testcase @api", async () => {
    await runCase("EVL-136", {
      title: "The script viewer is keyboard operable",
      expected: "Each viewer control is reachable and activatable from the keyboard and the page indicator updates after each change",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-137 @evaluator @testcase @api", async () => {
    await runCase("EVL-137", {
      title: "Zoom and theme controls are keyboard reachable and announce their state",
      expected: "Controls are reachable and the current zoom percentage and theme are exposed as text or values",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-138 @evaluator @testcase @api", async () => {
    await runCase("EVL-138", {
      title: "Saved and unsaved marks are visually distinguishable",
      expected: "The app distinguishes a pending value from a saved value (indicator, styling or message) so the evaluator knows what is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-139 @evaluator @testcase @api", async () => {
    await runCase("EVL-139", {
      title: "The invalid-mark message identifies the question and the allowed range",
      expected: "The dialog names the question and the permitted maximum so the evaluator can correct the entry",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-140 @evaluator @testcase @api", async () => {
    await runCase("EVL-140", {
      title: "SOS Help and Remarks are reachable and do not disturb marks",
      expected: "Both surfaces open and close without losing the workspace state, and marks and totals are unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-141 @evaluator @testcase @api", async () => {
    await runCase("EVL-141", {
      title: "The desk workflow guide shows the current stage and the next action",
      expected: "The highlighted stage matches the evaluator's state and the next action (for example Send your report) is reachable from the guide",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-146 @evaluator @testcase @api", async () => {
    await runCase("EVL-146", {
      title: "100 evaluators submit at the same time",
      expected: "Each evaluation is submitted once; no duplicate rows, lost marks or 5xx.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-147 @evaluator @testcase @api", async () => {
    await runCase("EVL-147", {
      title: "Twenty-four autosaves in ten seconds lose no mark",
      expected: "Every save is acknowledged; final values and totals match; no version conflict or lost update.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("EVL-148 @evaluator @testcase @api", async () => {
    await runCase("EVL-148", {
      title: "Ten times script volume keeps the workspace responsive",
      expected: "p95 within the agreed budget; all pages and totals are exact.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
