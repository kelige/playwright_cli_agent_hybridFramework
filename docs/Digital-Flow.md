# Digital Evaluation Workflow - Roles, Responsibilities and End-to-End Flow

System: ADMIEZO / Digital Evaluation System (DVS)
Audience: testers, reviewers, managers and anyone who needs to understand the complete business flow.

---

## 1. One-line summary

A Platform Admin creates a university from the control plane. The new University Admin builds its academic setup. Chairman, Chief Examiner, User Manager, Scanner Operator and Evaluator work through a strict chain until the Chief moderates the marked script, the Chairman forwards the report, and the University Admin receives the final result.

---

## 2. Complete workflow chart

```text
                    +------------------------------------+
                    |       PLATFORM CONTROL PLANE       |
                    |   Platform Admin: New university    |
                    +------------------+-----------------+
                                       |
                        one-time password + tenant URL
                                       |
                                       v
+---------------------------------------------------------------+
|                   UNIVERSITY ADMIN                            |
|  first login -> permanent password                            |
|  academic structure -> papers -> marking scheme -> centre     |
|  create Chairman + User Manager -> security policy            |
+----------------+------------------------------+---------------+
                 |                              |
     creates Chairman                  creates User Manager
                 |                              |
                 v                              v
+--------------------------+      +-----------------------------+
| CHAIRMAN                 |      | USER MANAGER                |
| register + nominate      |      | create Scanner Operator     |
| Chief Examiner           |      | assign centre + modules     |
+------------+-------------+      +--------------+--------------+
             |                                   |
             v                                   v
+--------------------------+      +-----------------------------+
| CHIEF EXAMINER           |      | SCANNER OPERATOR            |
| accept nomination        |      | choose paper -> capture     |
| register/nominate Evals  |      | verify -> close -> submit   |
+------------+-------------+      +--------------+--------------+
             |                                   |
             |      submitted packet             |
             |<----------------------------------+
             |   + Evaluator face attendance
             v
+---------------------------------------------------------------+
| CHIEF EXAMINER: allocate packet to eligible Evaluator         |
+-----------------------------------+---------------------------+
                                    |
                                    v
+---------------------------------------------------------------+
| EVALUATOR                                                     |
| face enroll -> attendance -> secure check -> mark -> submit   |
+-----------------------------------+---------------------------+
                                    |
                                    v
+---------------------------------------------------------------+
| CHIEF EXAMINER: moderate                                      |
| select -> review samples -> approve -> send report           |
+-----------------------------------+---------------------------+
                                    |
                                    v
+---------------------------------------------------------------+
| CHAIRMAN: forward moderation report                           |
+-----------------------------------+---------------------------+
                                    |
                                    v
+---------------------------------------------------------------+
| UNIVERSITY ADMIN: receives result                             |
| script rows + totals + moderation report + result exports     |
+---------------------------------------------------------------+
```

**How to read the chart**

- Top to bottom is the business order.
- Arrows show the hand-off from one role to the next.
- The University Admin has two branches: one for academic management (Chairman) and one for account delegation (User Manager).
- Scanner Operator produces the digital packet; Evaluator produces the marked and submitted result; Chief Examiner moderates; Chairman forwards; Admin receives.

---

## 3. All roles at a glance

| Role | Main workspace | Main job | Creates or controls | Hands to |
| --- | --- | --- | --- | --- |
| Platform Admin | Platform control plane -> Universities | Create a new university and hand over first access | University tenant, admin handover | University Admin |
| University Admin | Exam configuration, Marking schemes, Access governance | Build and own the complete evaluation setup; receive final result | Academic structure, papers, centre, Chairman, User Manager, policy | Chairman, User Manager, Evaluator policy, final receiver |
| Chairman | Chief nominations, Chief master | Register and nominate Chief Examiner; forward moderation report | Chief profile/nomination, forwarded report | Chief Examiner, then University Admin |
| Chief Examiner | Allocation engine, Evaluator master, Manage team, Attendance, Moderation, Moderation reports, Live monitoring | Run the exam marking team, allocate packets, moderate marked work | Evaluator accounts, packet allocation, moderation report | Evaluator, then Chairman |
| User Manager | User management | Create and manage ordinary university accounts | Scanner Operator and other permitted users | Scanner Operator |
| Scanner Operator | Digitization | Turn physical answer scripts into verified digital packets | Digitized scripts, submitted packet | Chief Examiner |
| Evaluator | Evaluation desk | Verify identity, mark assigned scripts, submit result | Marked evaluation, completion report | Chief Examiner |

Optional role note: **Exam Invigilator** is an optional role exposed in access governance, not part of the main workflow. **Examination Controller** is not offered as a provisionable role in the current build; do not include it in the main flow.

---

## 4. Role-by-role details

### 4.1 Platform Admin

**Where they work:** Platform control plane (`PLATFORM_URL`) -> Platform -> Universities (heading "University management", eyebrow "Super Admin").

**Main job:** Create a new university tenant and hand over its first access. This is the entry point of the entire workflow.

**What they do**

1. Sign in to the platform console.
2. Open **Platform -> Universities**.
3. Click **New university** and enter:
   - university name,
   - university code,
   - Administrator first name,
   - Administrator last name,
   - Administrator email,
   - optional subdomain, plan, data region, enabled modules and branding fields.
4. Provision the university. The create request returns success and the **Administrator handover** sheet appears.
5. Capture the one-time handover:
   - administrator email,
   - temporary password (via **Copy temporary password**),
   - tenant URL (or derived from subdomain + base domain),
   - **Open university workspace** link.
6. Hand over the tenant URL and temporary password to the new University Admin.

**What they create or control**

- New isolated university tenant.
- Initial university Administrator account.
- One-time handover password and tenant URL.
- Optional tenant settings accepted at creation.

**Boundaries and guardrails**

- The Platform Admin stays above the tenant. The platform session cannot be reused as a tenant workspace session.
- The handover password is shown once and is not stored or re-displayed.
- The Platform Admin does not configure programmes, papers, centres, marking teams or evaluations inside the university.
- The run only persists the new tenant URL and permanent Admin credentials after first login. The temporary password is never saved.

**Hand-off:** Tenant URL plus one-time password to the new University Admin.

**What can stop this stage**

- Platform unreachable or provisioning timeout.
- Duplicate university code or invalid required fields.
- Response missing handover values.
- Platform session invalid or anonymous request refused.

---

### 4.2 University Admin

**Where they work:** Tenant workspace with sidebar **Exam configuration**, **Marking schemes** and **Access governance**.

**Main job:** Own the university. Build the academic structure, prepare the paper and marking scheme, activate the evaluation centre, create the Chairman and User Manager, control the evaluation security policy, and finally receive the result.

This is the largest role in the workflow.

**Step 1 - First login**

1. Open the tenant URL.
2. Sign in with the one-time handover password.
3. On **Set your password**, enter the permanent password twice and submit.
4. The authenticated shell renders. Only the permanent credentials are persisted; the temporary password is discarded.

**Step 2 - Build the academic structure (Exam configuration)**

Create records in dependency order:

1. **Degree / Programme** - programme code and name.
2. **Scheme / Regulation** - code, title and applicable programme.
3. **Academic year** - attached to the regulation.
4. **Exam session** - programme, academic year and session name.
5. **Old course / branch** - historical course code and name where needed.
6. **Subject** - programme, regulation, academic year, course, semester, subject code, subject name and one or more sessions.

Each record must exist before the next one can use it. The subject carries the full academic context into labels used by later screens.

**Step 3 - Papers and documents**

1. Open **Exam configuration -> Papers -> Add Paper**.
2. Choose paper type, exam session and subject.
3. Enter paper code, title, maximum marks, pass marks, scripts per packet and pages per script.
4. Create the paper as a draft.
5. Upload the official question paper PDF.
6. Configure sections: section structure, question counts and module splits. Validate that the split sums to the question marks.
7. Save section configuration and submit the paper.
8. Submitted paper is locked for use in scanning and evaluation.

Negative rules: pass marks cannot exceed maximum marks; zero packet size or zero pages per script is refused; missing session/subject, invalid PDF or non-summing module split is refused.

**Step 4 - Marking scheme**

1. Open **Marking schemes -> New scheme version**.
2. Select the paper, enter title and upload the scheme of evaluation PDF.
3. Save.
4. The version appears in the paper's scheme history and is served to the evaluator as **Scheme of evaluation**.

**Step 5 - Evaluation centre**

1. Open **Access governance -> Centres & camps**.
2. Complete **New operation** (centre name; centre code generated by the system).
3. Run the operation and verify the centre row.
4. Click **Check readiness**, then **Activate**.
5. The activated centre becomes selectable as **Operational centre** for users such as the Scanner Operator.

**Step 6 - Create Chairman and User Manager**

1. Open **Access governance -> Access -> Add user**.
2. Enter first name, last name and institutional email.
3. Select the role.
   - Chairman requires a programme/degree.
   - User Manager is created as the tenant's delegated account manager.
   - Required sensitive action check: actor password or authenticator code -> **Verify**.
4. Select operational centre or no centre.
5. Review module access defaults.
6. Create user and capture the handover sheet: User ID, temporary password, expiry, Done.
7. The user row shows role, centre and module list.

In the main workflow, the Admin creates the Chairman and the User Manager. The Chairman creates the Chief Examiner; the Chief creates Evaluators; the User Manager creates the Scanner Operator. The Admin does not need to create every role directly.

**Step 7 - Evaluation security policy**

1. Open **Access governance -> Evaluation security**.
2. Review and set session controls:
   - camera on, fullscreen required, incident recording, single display, pause on violation,
   - session timeout, concurrent sessions, step-up validity,
   - failed login limit, lockout, MFA, trusted device, DLP and risk thresholds,
   - evaluation session timeout, heartbeat, no-face timeout, retention, identity verification, resume step-up, clipboard/download/print/screenshot restrictions, inactivity lock, minimum evaluation minutes and AI settings.
3. Save the policy and complete the sensitive action check.
4. Policy values persist and the policy version increments once per save.
5. The evaluator's secure-evaluation dialog reflects the active policy.

**What the Admin does not do**

- Does not personally register the Chief Examiner (Chairman does).
- Does not register or nominate Evaluators (Chief Examiner does).
- Does not create the Scanner Operator in the main delegated workflow (User Manager does).
- Does not type other users' passwords; each user receives their own one-time password and sets their own permanent password.
- Does not bypass the face or camera gates.

**Final job - receive the result**

At the end of the workflow, the Admin opens the result view and sees:

- one row per script with paper, script identity, evaluator/marker, status and total marks,
- the forwarded moderation report confirming the marking was reviewed,
- exportable result page and result file,
- a one-page milestone checklist that marks each business stage as evidence,
- a final verdict that the flow completed or did not complete.

**Hand-off:** Chairman, User Manager and policy controls feed the middle roles; the Admin is the final receiver.

---

### 4.3 Chairman

**Where they work:** Sidebar **Chief nominations** and **Chief master**.

**Main job:** Academic owner of a programme. Register the Chief Examiner, nominate them so their access is created, and later forward the Chief's moderation report to the Admin.

**What they do**

1. Sign in with the Chairman account and complete the first-time password set.
2. Open the nominations gate: blocking prompt with **Open Chief nominations**.
3. Select the subject (for example `KAN001 - KANNADA`) and open **Chief master**.
4. Register the Chief Examiner:
   - Profile: full name, email, institution, department, experience in years.
   - Optional details under **Complete profile later**: mobile, employee ID, designation, qualification, employment type.
   - Continue to subjects, select at least one qualifying subject with the full context label.
   - Click **Register chief examiner**.
   - Verify the profile exists in **View profiles** and **Edit profile** is available.
5. Remember: registration alone does not issue login credentials. The profile is only registered.
6. Nominate the Chief:
   - Open **Chief nominations**, select the subject.
   - Click **Nominate** on the intended Chief Examiner.
   - Status becomes awaiting acceptance.
   - Handover sheet appears only when a login is provisioned: login email, temporary password, Done.
7. The Chief signs in and accepts the nomination.
8. Much later in the flow, the Chairman receives the moderation report from the Chief Examiner and forwards it to the University Admin. Forwarding is what makes the report visible to the Admin.

**What they create or control**

- Chief Examiner profile and subject expertise.
- Chief Examiner nomination status.
- Later, forwarding of the moderation report.

**Boundaries and guardrails**

- Chairman scope is limited to the assigned programme and subject.
- The Chairman cannot register evaluators, allocate packets, mark scripts or decide moderation.
- Registration and nomination are separate steps: a registered Chief without a nomination gets no login.
- The Chairman does not create the Admin result view directly; forwarding produces that visibility.

**Hand-off:** Chief nomination (and login handover) to Chief Examiner; forwarded moderation report to University Admin.

---

### 4.4 Chief Examiner

**Where they work:** Sidebar **Allocation engine**, **Evaluator master**, **Manage team**, **Attendance**, **Moderation**, **Moderation reports**, **Live monitoring**.

**Main job:** Run the examination marking team for the accepted subject. Accept the nomination, register and nominate Evaluators, allocate the scanned packet to an eligible Evaluator, monitor attendance and moderation, and send the moderation report to the Chairman.

**Step 1 - Accept nomination**

1. Sign in as the nominated Chief and complete the first-time password set.
2. The subject nominations table shows Subject, Status and Action (for example `KAN001 - KANNADA`, `Awaiting your acceptance`).
3. Click **Accept nomination**.
4. Acceptance unlocks the restricted Chief workspaces. Before acceptance, the workspace is limited.

**Step 2 - Register Evaluators**

1. Open **Evaluator master -> Register evaluator**.
2. Profile: full name, email, institution, department, experience; optional details under **Complete profile later**.
3. Continue to subjects and select qualifying subjects.
4. In **Login**, choose **Create login and issue a temporary password** or **Later**.
5. Register the evaluator. **Edit profile / Deactivate** are available on the profile.
6. Registration alone does not make the evaluator a team member or allocate work.

**Step 3 - Manage team and nominate**

1. Open **Manage team**; the accepted subject card shows subject, code and Accepted state.
2. Select an eligible evaluator and click **Nominate**.
3. Verify the handover sheet: login email, temporary password, copy temporary password, Done.
4. The evaluator appears with nomination state and can sign in after first-time password set.

**Step 4 - Monitor attendance**

1. Open **Attendance**.
2. Presence is driven by the evaluator's actual attendance state, not by account activity or a background API login.
3. Allocation requires the evaluator to have passed attendance for the assigned session.

**Step 5 - Allocate the packet**

1. Open **Allocation engine**.
2. A ready-packet notice appears after the Scanner Operator submits a complete packet.
3. Select the **Examiner batch** and the packet (stored and closed state).
4. Choose an eligible evaluator; the screen shows eligibility blockers when the evaluator is not eligible.
5. Click **Allocate packet**.
6. No partial assignment: every script in the packet goes to the same evaluator.
7. An ineligible evaluator (absent, not in the team, missing expertise, already holding an active packet) cannot be allocated.
8. The Evaluator receives the packet on the **Evaluation desk**.

**Step 6 - Live monitoring**

1. Open **Live monitoring**.
2. View evaluator session and heartbeat information during active evaluation.

**Step 7 - Moderation**

1. Open **Moderation**. Only submitted work is listed; work not submitted cannot be moderated.
2. Select the submitted work for moderation. This creates a moderation operation.
3. Review the required samples and record that each sample was seen.
4. Only after the samples are reviewed, give the decision: **Approve**.
5. The application enforces the order: select -> review samples -> decide. Trying to decide before reviews is refused.
6. Approval produces a moderation report.
7. Open **Moderation reports** and send the report to the Chairman.

**What they create or control**

- Accepted Chief scope.
- Evaluator profiles and evaluator account handovers.
- Team nomination list.
- Packet allocation to an eligible evaluator.
- Moderation operation, sample review and decision.
- Moderation report sent to Chairman.

**Boundaries and guardrails**

- Chief scope is limited to accepted subjects.
- Cannot allocate before a packet is submitted and the evaluator has passed attendance.
- Cannot allocate a packet to an ineligible evaluator.
- Cannot moderate unsubmitted work.
- Cannot approve moderation before recording sample reviews.
- Does not change the Admin evaluation security policy and does not receive the final result as the owner.

---

### 4.5 User Manager

**Where they work:** Sidebar **User management**.

**Main job:** Onboard ordinary university users. In the main workflow, the User Manager creates the Scanner Operator and assigns the correct centre and module scope.

**What they do**

1. Sign in as User Manager and complete the first-time password set.
2. Open **User management**.
3. Click **Add user**.
4. Complete the sensitive-action check: enter the actor's password or authenticator code -> **Verify**.
5. In **Add university user** enter first name, last name and institutional email.
6. Select the role. Available roles shown to this role include **Exam invigilator** and **Scanner operator**, plus other exposed roles.
7. Select operational centre:
   - **Select active centre** is required for Scanner Operator.
   - **No operational centre** is allowed only where the selected role permits it.
8. Review **Module access** defaults for the role.
9. Click **Create user**.
10. Capture the handover sheet: user ID, temporary password, expiry, Done.
11. Verify the user row shows role, centre and module list.

Negative rules: duplicate email, invalid email, missing first/last name, missing role and missing centre for Scanner Operator are refused.

**What they create or control**

- Ordinary university users, including the Scanner Operator in the main flow.
- Role assignment within the User Manager's permitted role list.
- Operational centre assignment and module access scope.
- One-time password handover for created users.

**Boundaries and guardrails**

- Cannot grant more access than its own role allows.
- Cannot grant module access outside the permitted defaults for the selected role.
- Cannot create or alter the evaluation security policy.
- Cannot perform Admin-level academic configuration.
- Sensitive actions require the actor's own password or authenticator code.

**Hand-off:** Scanner Operator login and centre assignment to the Scanner Operator.

---

### 4.6 Scanner Operator

**Where they work:** Sidebar **Digitization**. Workspace tabs **Digitize scripts** and **Approved rescans**. The **Operating centre** shown must match the Scanner Operator's assigned centre.

**Main job:** Turn physical answer scripts into verified digital scripts and submit a complete packet to the Chief Examiner.

**Step 1 - Choose paper**

1. Sign in as Scanner Operator (first-time password set).
2. Verify the workflow: Choose paper -> Capture pages -> Processing & storage -> Submit to chief -> Approved rescans.
3. Confirm **Operating centre** matches the assigned centre.
4. Select the **QP code** (paper code) for a submitted paper available to that centre.
5. Paper settings show scripts per packet and pages per script.
6. Only papers for the assigned centre are selectable.

**Step 2 - Capture pages**

Capture method: **Upload**

1. Choose the image for **First remaining page** (the page after the cut cover).
2. Choose **Remaining script pages** in filename order.
3. Do not upload the cut cover.
4. Verify page count matches the paper setting.
5. Click **Submit script**.
6. Verify script identity, page count and processing state.

Capture method: **Scanner**

1. Switch **Capture method: Scanner**.
2. Verify scanner status; when no device is confirmed the page shows `Scanner: Not verified`.
3. If a scanner is available, scan pages and verify order and count.
4. If scanner hardware is unavailable, mark the environment blocked. Do not fake a scanner result.

Every uploaded/captured page is verified against a fingerprint, so a corrupted or half-finished page cannot pass through.

**Step 3 - Review packets and submit to Chief**

1. Repeat capture until the packet has the required number of scripts.
2. Close the scan so the script is stored.
3. Open **Review packets** and verify packet identity and stored scripts.
4. Click **Submit packet**.
5. The packet becomes submitted and appears ready for Chief allocation.
6. An incomplete packet cannot be allocated.

**Approved rescans**

- The **Approved rescans** tab handles approved re-scanning or replacement work when a page or script needs correction.

**What they create or control**

- Registered script records with page counts and checksums.
- Digital page images and script processing state.
- Complete packets and packet submission.

**Boundaries and guardrails**

- Tied to one operating centre.
- Cannot open or mark scripts.
- Cannot allocate packets or moderate.
- Cannot submit an incomplete packet as allocation-ready.
- Cannot fake scanner hardware capture.

**Hand-off:** Submitted packet to Chief Examiner for allocation.

---

### 4.7 Evaluator

**Where they work:** Sidebar **Evaluation desk**. Workflow shown: Open your packet -> Evaluate scripts -> Submit evaluation -> Send your report -> Follow up.

**Main job:** The only role that marks scripts. Prove identity and attendance, pass the secure-evaluation check, mark the assigned script, submit it, and send the completion report.

**Step 1 - Open assigned packet**

1. Sign in as the nominated Evaluator and complete the first-time password set.
2. Verify assigned script counters, **Packet / subject group** selector and queue columns: Script #, Subject / Paper, Round, Progress, Due, State, Controls.
3. Only assigned scripts are listed; the assigned state is `Assigned`.

**Step 2 - Face enrollment (first time only)**

1. On first entry the screen shows **Register your face**.
2. Click **Open camera** and allow camera access.
3. The **Face enrollment** dialog verifies:
   - Camera,
   - Single face,
   - Liveness (real person, not a photograph),
   - Quality.
4. Complete enrollment with **Enroll**.
5. Enrollment is one-time and tied to the person. Later logins ask only for a quick face check.
6. Camera denial blocks the secure flow with a clear message.

This is a human-in-the-loop step. Automation must not fake or skip the real camera capture.

**Step 3 - Attendance check**

1. The separate face check records attendance for that signed-in session.
2. Face enrollment proves identity; attendance proves presence for today's session.
3. Attendance is bound to the browser session. A separate background API session with the same account has not passed attendance and is refused.
4. The Chief Examiner cannot allocate until the Evaluator has passed attendance.

**Step 4 - Secure evaluation check**

1. Click **EVALUATE** on the assigned script.
2. The **Secure evaluation check** dialog lists subject/paper and session context with policy rows:
   - Webcam,
   - Face,
   - Displays,
   - Headphones,
   - Fullscreen.
3. Tick the acknowledgement: the session is monitored under institutional security policy.
4. Click **Run security checks**.
5. **Begin secure evaluation** enables only after all required checks pass.
6. A failed check (camera off, extra display, missing fullscreen when required) blocks or pauses the session.

**Step 5 - Mark the script**

1. Click **Begin secure evaluation**.
2. The marking workspace shows:
   - subject and paper code, Script 1 of N, Round, progress, timer,
   - AI analysis, Remarks, SOS Help, Full screen,
   - reference documents: Question paper, Scheme of evaluation, Annotations,
   - viewer controls: Previous page, page number, Next page, theme, zoom out, zoom in, fit to width,
   - anonymous script pages labelled page 1..N with no candidate identity,
   - consolidated question marks table grouped by section with attempt rules and marks per question.
3. Enter marks per question. Zero is valid; unanswered questions record 0 with outcome unanswered.
4. Grand Total and Final Marks update from the entered marks.
5. Out-of-range or negative marks (for example `-8` or `8-`) are blocked with an acknowledgement dialog and are not stored.
6. Annotations, remarks and AI analysis do not change submitted marks.
7. Review all script pages and question sections. The script must be fully evaluated before submission.

**Step 6 - Timer, pause, resume, exit and reject**

1. **Submit evaluation** is not available until the evaluation timer ends; the screen says submission is available after the timer ends. The test must wait out the timer, not force a disabled button.
2. **Pause evaluation** resumes only after the actor's password or step-up verification, then re-run checks, then continue to the secure check, then Begin secure evaluation. Progress and marks survive the pause.
3. **Pause evaluation -> Save and exit** requires an exit reason:
   - Technical problem,
   - Script is unreadable,
   - Need clarification,
   - Personal reason,
   - Wrong script assigned,
   - Time unavailable,
   - Other.
4. Saved marks persist as a draft when the script is reopened.
5. **Reject Paper** requires a reason and follows the review/exception and follow-up flow.

**Step 7 - Submit and report**

1. After the timer ends and the script is complete, click **Submit evaluation**.
2. The script state changes from assigned/in progress to submitted.
3. One submitted script does not complete the whole packet.
4. Open **Send your report**.
5. Use **Generate report** / **Download report** to create the completion report.
6. Send the report to the Chief only after explicit confirmation; download-only does not send it.
7. Open **Follow up**; rejected and rework items appear with reasons.

**What they create or control**

- Face enrollment record (one-time).
- Attendance record for the signed-in session.
- Marks per question, totals and evaluation outcome.
- Submitted evaluation and completion report.
- Pause/exit/reject reason records.

**Boundaries and guardrails**

- One packet at a time. A packet must be fully marked and submitted before the next is handed over.
- Only assigned scripts are visible.
- Cannot open or evaluate another evaluator's assignment.
- Cannot bypass face enrollment, attendance, security checks, fullscreen/camera rules or the timer gate.
- Cannot mark outside the valid range.
- Submission, report generation and report sending are separate actions.
- The Evaluator does not moderate, allocate or change security policy.

---

## 5. Stage-by-stage handoff

| # | Stage | Actor | Action | Output or gate | Next actor |
| ---: | --- | --- | --- | --- | --- |
| 1 | Control plane | Platform Admin | Create university | Tenant, Admin account, one-time password, tenant URL | University Admin |
| 2 | First login | University Admin | Set permanent password | Authenticated tenant shell; temp password discarded | University Admin |
| 3 | Academic setup | University Admin | Create programme -> regulation -> year -> session -> course -> subject | Complete academic chain | University Admin |
| 4 | Paper | University Admin | Create paper, upload PDF, configure sections, submit, create marking scheme | Submitted paper and frozen scheme | Scanner, Evaluator |
| 5 | Centre | University Admin | Create centre, check readiness, activate | Active operational centre | User Manager, Scanner |
| 6 | Account delegation | University Admin | Create Chairman and User Manager | One-time handovers | Chairman, User Manager |
| 7 | Policy | University Admin | Save evaluation security policy | Policy version; controls evaluator secure check | Evaluator |
| 8 | Chief nomination | Chairman | Register Chief, nominate | Chief profile + one-time login handover | Chief Examiner |
| 9 | Chief acceptance | Chief Examiner | Accept nomination | Subject-scoped Chief workplace unlocked | Chief Examiner |
| 10 | Evaluator nomination | Chief Examiner | Register and nominate Evaluators | Evaluator profiles + login handovers | Evaluator |
| 11 | Scanner | User Manager | Create Scanner Operator with centre and modules | Scanner login handover | Scanner Operator |
| 12 | Digitization | Scanner Operator | Select paper, capture pages, verify, close, submit packet | Submitted packet ready for allocation | Chief Examiner |
| 13 | Attendance | Evaluator | Face enrollment (first time), attendance check | Attendance recorded for signed-in session | Chief Examiner |
| 14 | Allocation | Chief Examiner | Select packet and eligible Evaluator | Packet assigned to one evaluator | Evaluator |
| 15 | Secure evaluation | Evaluator | Security checks, mark questions, wait timer, submit | Submitted evaluation | Chief Examiner |
| 16 | Moderation | Chief Examiner | Select work, review samples, approve | Moderation operation and moderation report | Chairman |
| 17 | Forward | Chairman | Forward moderation report | Report visible to University Admin | University Admin |
| 18 | Final result | University Admin | Open results, moderation report and exports | Result rows, total marks, checklist and export files | End |

---

## 6. Dependency and gate diagram

The order is not optional. Every gate exists because the application needs the previous output.

```text
Academic chain:
Programme
   -> Regulation
      -> Academic year
         -> Exam session
Subject needs Programme + Regulation + Academic year + Course + Semester
Paper needs Subject + Exam session
Paper submit needs Question paper PDF + valid Section config
Marking scheme needs Paper + Scheme PDF
Centre needs Readiness check -> Activation

People chain:
Admin creates Chairman + User Manager
Chairman registers Chief -> nominates Chief -> Chief login issued
Chief accepts -> registers Evaluator -> nominates Evaluator -> Evaluator login issued
User Manager creates Scanner Operator -> centre assigned

Work chain:
Scanner submits closed packet
   + Evaluator passes face attendance
      -> Chief can allocate packet
         -> Evaluator passes secure check
            -> Evaluator marks all questions + timer ends
               -> Evaluator submits
                  -> Chief selects moderation
                     -> Chief reviews all samples
                        -> Chief approves
                           -> Moderation report created
                              -> Chairman forwards
                                 -> Admin receives result
```

**Gate rules summarized**

- A child configuration record cannot be created before its parent.
- A paper cannot be submitted without its documents and valid section sums.
- An evaluator cannot be allocated a packet before the packet is submitted and attendance is recorded.
- A packet is allocated as one unit; every script goes to the same evaluator.
- An evaluator cannot open the marking workspace before enrollment, attendance and security checks pass.
- Submission is blocked until the timer ends and the script is complete.
- Moderation cannot start before evaluation is submitted.
- Moderation cannot be approved before all required samples are reviewed.
- The Admin cannot see the moderation report before the Chairman forwards it.

---

## 7. What the Administrator receives at the end

At the end of the complete flow, the University Admin has:

1. **Result view**
   - one row for every evaluated script,
   - paper and script identity,
   - evaluator/marker name,
   - status,
   - total marks.

2. **Forwarded moderation report**
   - confirms the Chief Examiner moderated the marked work,
   - shows the report was forwarded by the Chairman,
   - is visible on the Admin side only after forwarding.

3. **Durable result artifacts**
   - result page for the run (HTML/JSON),
   - exported result sheet in Excel and CSV,
   - one-page milestone checklist of every stage with green ticks.

4. **Final checklist**
   - University created,
   - Admin first login completed,
   - academic setup completed,
   - paper and scheme created and submitted,
   - centre activated,
   - Chairman, User Manager, Chief Examiner, Evaluator and Scanner Operator created,
   - scripts digitized and packet submitted,
   - evaluation marked and submitted,
   - moderation approved,
   - report forwarded,
   - Admin received result report.

The checklist is the final proof that the entire business chain completed, not just that one button clicked.

---

## 8. What can stop the workflow

| Stop condition | Nature | Expected handling |
| --- | --- | --- |
| Real face enrollment / attendance | Human-in-the-loop | Open visible browser and wait for the human to complete the camera step; do not fake it |
| Camera permission denied | Product/security gate | Flow is blocked with a clear message |
| Face model or external detection download blocked | Environment or product defect | Report accurately; do not bypass face checks |
| Background API session without attendance | Correct security refusal | Reuse the browser session that passed the face check |
| Security policy timer not reached | Correct gate | Wait for timer to end; do not dispatch synthetic clicks |
| Scanner hardware unavailable | Environment blocked | Mark blocked; do not fake scanner capture |
| Missing parent record | Data/setup failure | Earlier stage did not finish; fix the chain, not the last screen |
| Packet not submitted | Allocation gate | Scanner must submit a complete packet first |
| Attendance not passed | Allocation gate | Evaluator must complete attendance first |
| Samples not reviewed | Moderation gate | Chief must review samples before approve |
| Report not forwarded | Visibility gate | Chairman must forward before Admin sees it |

---

## 9. The full flow in one paragraph

Platform Admin creates a university and hands over a one-time password and tenant URL. University Admin sets a permanent password, builds the academic structure, creates and submits the paper with question paper and sections, creates a versioned marking scheme, activates the evaluation centre, creates the Chairman and User Manager, and configures the evaluation security policy. Chairman registers and nominates the Chief Examiner. Chief Examiner accepts, registers and nominates the Evaluators. User Manager creates the Scanner Operator. Scanner Operator captures and verifies every script page, closes the scan, reviews the packet and submits it. Evaluator enrolls their face, passes attendance and the secure-evaluation checks, marks the script question by question, waits for the timer, submits, and sends the completion report. Chief Examiner selects the submitted work for moderation, reviews the samples, approves, and sends the moderation report. Chairman forwards the report. University Admin finally sees every script result, total, moderation report, exported result files and a green-tick checklist of the whole journey.





