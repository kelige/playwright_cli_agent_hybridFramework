# BUG_DVS — Defect Log

### DVS-MXPPQ1PV-D6PG — Scanner operating centre does not match its assignment

- Date: 2026-12-16T05:51:27.283Z
- Role: scanner-operator
- Area: Centre Scope
- Severity: S1
- Test case: SCN-003
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: catalog centre id matches the provisioned centre
- Actual: provisioned centre id

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/SCN-003/defect.txt, test-results/evidence/SCN-003/response.html, test-results/evidence/SCN-003/screenshot.png, test-results/evidence/SCN-003/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPQ9HP-WC8G — Submitted paper is missing or its settings differ

- Date: 2026-12-16T05:51:37.357Z
- Role: scanner-operator
- Area: Paper Selection
- Severity: S1
- Test case: SCN-032
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: run paper lists configured code, title, packet size and page count
- Actual: workflow paper

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/SCN-032/defect.txt, test-results/evidence/SCN-032/response.html, test-results/evidence/SCN-032/screenshot.png, test-results/evidence/SCN-032/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPQCG3-DDYZ — Subject-script list omits the workflow packet

- Date: 2026-12-16T05:51:41.187Z
- Role: scanner-operator
- Area: Paper Selection
- Severity: S2
- Test case: SCN-033
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: paper groups include workflow group and script
- Actual: workflow paper id

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/SCN-033/defect.txt, test-results/evidence/SCN-033/response.html, test-results/evidence/SCN-033/screenshot.png, test-results/evidence/SCN-033/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPQG32-6B8O — The workflow paper is not selectable for script creation

- Date: 2026-12-16T05:51:45.903Z
- Role: scanner-operator
- Area: Script Registration
- Severity: S1
- Test case: SCN-043
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: the submitted workflow paper is listed
- Actual: The receiving catalog did not return the workflow paper.
- Evidence: test-results/evidence/SCN-043/defect.txt, test-results/evidence/SCN-043/response.html, test-results/evidence/SCN-043/screenshot.png, test-results/evidence/SCN-043/video.webm
- AI triage: [unknown, low confidence, local-rules] The captured text does not point clearly to one failure class. Next step: Review the screenshot, DOM snapshot and test output together.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
