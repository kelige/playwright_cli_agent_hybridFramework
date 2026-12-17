# BUG_DVS — Defect Log

### DVS-MXPPGIUE-AA5B — Scanner operator module access offers digitization only

- Date: 2026-12-16T05:44:02.918Z
- Role: user-manager
- Area: role and module defaults
- Severity: S2
- Test case: USM-039
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: Digitization is selected and Evaluation, Configuration and Security are absent
- Actual: expect(received).toContain(expected) // indexOf

Expected substring: "checkbox \"Digitization\""
Received string:    "- group \"Module access\":
  - text: Module access
  - checkbox \"Evaluation\" [checked] [disabled]
  - text: Evaluation"
- Evidence: test-results/evidence/USM-039/defect.txt, test-results/evidence/USM-039/screenshot.png, test-results/evidence/USM-039/page.html, test-results/evidence/USM-039/video.webm, test-results/evidence/USM-039/trace.zip
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPGJJ6-MPL3 — Role selector offers Exam invigilator as an optional role

- Date: 2026-12-16T05:44:03.810Z
- Role: user-manager
- Area: role and module defaults
- Severity: S3
- Test case: USM-041
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: Exam invigilator appears in the role options
- Actual: expect(received).toMatch(expected)

Expected pattern: /Exam invigilator/i
Received string:  "- dialog:
  - heading \"Add university user\" [level=2]
  - paragraph: Create sign-in credentials and select the modules this person can access.
  - button \"Close\"
  - text: First name
  - textbox \"First name\"
  - text: Last name
  - textbox \"Last name\"
  - text: Institutional email
  - textbox \"Institutional email\"
  - text: Role
  - button \"Scanner operator\" [expanded]
  - listbox \"Role\":
    - option \"Scanner operator\"
    - option \"Auditor\"
  - text: Operational centre
  - button \"No operational centre\"
  - group \"Module access\":
    - text: Module access
    - checkbox \"Evaluation\" [checked] [disabled]
    - text: Evaluation
  - button \"Cancel\"
  - button \"Create user\" [disabled]"
- Evidence: test-results/evidence/USM-041/defect.txt, test-results/evidence/USM-041/screenshot.png, test-results/evidence/USM-041/page.html, test-results/evidence/USM-041/video.webm
- AI triage: [test-defect, low confidence, local-rules] The locator evidence suggests the test may target a missing or ambiguous element. Next step: Compare the locator with the captured DOM and confirm the intended control.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPGZKY-UI76 — Role and module defaults are visible before Create user

- Date: 2026-12-16T05:44:24.610Z
- Role: user-manager
- Area: user provisioning
- Severity: S2
- Test case: USM-118
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: the default role and its module selection are visible before submission
- Actual: expect(locator).toBeChecked() failed

Locator: getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true })
Expected: checked
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeChecked" getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true }) with timeout 10000ms
  - waiting for getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true })

- Evidence: test-results/evidence/USM-118/defect.txt, test-results/evidence/USM-118/screenshot.png, test-results/evidence/USM-118/page.html, test-results/evidence/USM-118/video.webm, test-results/evidence/USM-118/trace.zip
- AI triage: [timing, low confidence, local-rules] The operation did not complete before its timeout. Next step: Check the captured page state to see whether the expected action completed late or never started.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPILRB-X8AU — Email local-part boundary accepts 64 characters and rejects 65

- Date: 2026-12-16T05:45:40.007Z
- Role: user-manager
- Area: input validation
- Severity: S2
- Test case: USM-056
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 64-character local part is stored; 65-character local part is rejected
- Actual: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 400
Received:    200
- Evidence: test-results/evidence/USM-056/defect.txt, test-results/evidence/USM-056/screenshot.png, test-results/evidence/USM-056/page.html, test-results/evidence/USM-056/video.webm, test-results/evidence/USM-056/trace.zip
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPIMBN-N3HO — Full email boundary accepts 254 characters and rejects 255

- Date: 2026-12-16T05:45:40.739Z
- Role: user-manager
- Area: input validation
- Severity: S2
- Test case: USM-057
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 254-character email is stored; 255-character email is rejected
- Actual: expect(received).toBeLessThan(expected)

Expected: < 300
Received:   500
- Evidence: test-results/evidence/USM-057/defect.txt, test-results/evidence/USM-057/screenshot.png, test-results/evidence/USM-057/page.html, test-results/evidence/USM-057/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPLL79-3NEX — No operational centre creates an exam invigilator without a centre

- Date: 2026-12-16T05:47:59.253Z
- Role: user-manager
- Area: user provisioning
- Severity: S2
- Test case: USM-065
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: member is created with operational_centre_id null
- Actual: create centre-free exam invigilator: expected 200, got 422 - {"detail": "Select an active centre for this operational role"}
- Evidence: test-results/evidence/USM-065/defect.txt, test-results/evidence/USM-065/screenshot.png, test-results/evidence/USM-065/page.html, test-results/evidence/USM-065/trace.zip
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
