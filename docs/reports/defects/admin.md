# BUG_DVS — Defect Log

### DVS-MXPPEIOG-AN0F — Unknown-account and wrong-password alerts reveal no account state

- Date: 2026-12-16T05:42:29.392Z
- Role: admin
- Area: authentication
- Severity: S2
- Test case: ADM-009
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: both failures use the generic sign-in alert and remain on the login route
- Actual: expect(received).toContain(expected) // indexOf

Expected substring: "Unable to sign in. Check your email and password, or contact your administrator."
Received string:    "A
Automation testing -245·
Dedicated, isolated university evaluation workspace·
🔒 Secure Institutional Workspace · Audited Environment
Welcome back·
Sign in to the evaluation control room.·
Email address
Password
Enter a valid lowercase email address
Sign in
Use a passkey"
- Evidence: test-results/evidence/ADM-009/defect.txt, test-results/evidence/ADM-009/response.html, test-results/evidence/ADM-009/screenshot.png, test-results/evidence/ADM-009/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPEQY2-CDLI — Paper creation or the pass-marks validation fails

- Date: 2026-12-16T05:42:40.106Z
- Role: admin
- Area: papers
- Severity: S1
- Test case: ADM-30/31
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: draft paper created; pass above max rejected
- Actual: create paper: expected 200, got 422 - {"detail": "Selected subject does not belong to the exam session programme"}
- Evidence: test-results/evidence/ADM-30-31/defect.txt, test-results/evidence/ADM-30-31/response.html, test-results/evidence/ADM-30-31/screenshot.png, test-results/evidence/ADM-30-31/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPETN4-7Z2R — The paper cannot be configured, uploaded and submitted

- Date: 2026-12-16T05:42:43.600Z
- Role: admin
- Area: papers
- Severity: S1
- Test case: ADM-32/33/34/35/36/044/045/047
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: sections ready, both PDFs uploaded, paper submitted
- Actual: paper content: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: test-results/evidence/ADM-32-33-34-35-36-044-045-047/defect.txt, test-results/evidence/ADM-32-33-34-35-36-044-045-047/response.html, test-results/evidence/ADM-32-33-34-35-36-044-045-047/screenshot.png, test-results/evidence/ADM-32-33-34-35-36-044-045-047/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPEW91-YRTK — The marking scheme cannot be created and frozen

- Date: 2026-12-16T05:42:46.982Z
- Role: admin
- Area: marking schemes
- Severity: S1
- Test case: ADM-37/38/056
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: scheme created and persisted as frozen
- Actual: create scheme: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: test-results/evidence/ADM-37-38-056/defect.txt, test-results/evidence/ADM-37-38-056/response.html, test-results/evidence/ADM-37-38-056/screenshot.png, test-results/evidence/ADM-37-38-056/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
