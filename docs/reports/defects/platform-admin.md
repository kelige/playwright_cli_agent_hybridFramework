# BUG_DVS — Defect Log

### DVS-MXPPAUZO-QIGB — Tenant details cannot be updated

- Date: 2026-12-16T05:39:38.724Z
- Role: platform-admin
- Area: Tenant lifecycle
- Severity: S2
- Test case: PAC-089
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 2xx and the list shows the new value exactly once
- Actual: expect(received).toBeLessThan(expected)

Expected: < 300
Received:   422
- Evidence: test-results/evidence/PAC-089/defect.txt, test-results/evidence/PAC-089/response.html, test-results/evidence/PAC-089/screenshot.png, test-results/evidence/PAC-089/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPBMZ9-QU91 — Tenant list contains duplicate ids or codes

- Date: 2026-12-16T05:40:14.997Z
- Role: platform-admin
- Area: University list
- Severity: S2
- Test case: PAC-025
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: every tenant has a unique id and code
- Actual: tenant ids are unique

expect(received).toBe(expected) // Object.is equality

Expected: 352
Received: 348
- Evidence: test-results/evidence/PAC-025/defect.txt, test-results/evidence/PAC-025/response.html, test-results/evidence/PAC-025/screenshot.png, test-results/evidence/PAC-025/video.webm
- AI triage: [data, medium confidence, local-rules] The error text points to missing, duplicate or invalid test data. Next step: Verify the case data and target record before rerunning.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPCR8J-Y6NI — Back and forward navigation breaks the platform console

- Date: 2026-12-16T05:41:07.172Z
- Role: platform-admin
- Area: Console navigation
- Severity: S3
- Test case: PAC-022
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: the console returns to University management after Back and Forward
- Actual: expect(locator).toBeVisible() failed

Locator: getByText('University management', { exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('University management', { exact: true }) with timeout 10000ms
  - waiting for getByText('University management', { exact: true })

- Evidence: test-results/evidence/PAC-022/defect.txt, test-results/evidence/PAC-022/response.html, test-results/evidence/PAC-022/screenshot.png, test-results/evidence/PAC-022/video.webm
- AI triage: [timing, low confidence, local-rules] The operation did not complete before its timeout. Next step: Check the captured page state to see whether the expected action completed late or never started.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPCUBB-I4Q0 — Platform console title does not identify the control plane

- Date: 2026-12-16T05:41:11.159Z
- Role: platform-admin
- Area: Console navigation
- Severity: S4
- Test case: PAC-023
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: a non-empty product title distinct from the tenant workspace title
- Actual: expect(received).not.toBe(expected) // Object.is equality

Expected: not "ADMIEZO | Evaluation Operations"
- Evidence: test-results/evidence/PAC-023/defect.txt, test-results/evidence/PAC-023/response.html, test-results/evidence/PAC-023/screenshot.png, test-results/evidence/PAC-023/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPD1WZ-6WHK — University list cannot be narrowed at scale

- Date: 2026-12-16T05:41:21.011Z
- Role: platform-admin
- Area: University list
- Severity: S3
- Test case: PAC-030
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: a search control can filter the university list by visible name or code
- Actual: No unique university name or code is available for search verification.
- Evidence: test-results/evidence/PAC-030/defect.txt, test-results/evidence/PAC-030/response.html, test-results/evidence/PAC-030/screenshot.png, test-results/evidence/PAC-030/video.webm
- AI triage: [unknown, low confidence, local-rules] The captured text does not point clearly to one failure class. Next step: Review the screenshot, DOM snapshot and test output together.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPDB1P-INLA — A provisioned university appears exactly once in the tenant list

- Date: 2026-12-16T05:41:32.845Z
- Role: platform-admin
- Area: university list
- Severity: S2
- Test case: PAC-026
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: each university id appears exactly once in the returned list
- Actual: duplicate university ids: 8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf, 8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf, 8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf, 8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf",
+   "8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf",
+   "8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf",
+   "8384c5ec-bbfd-4ce1-a430-6fb67b5f3ddf",
+ ]
- Evidence: test-results/evidence/PAC-026/defect.txt, test-results/evidence/PAC-026/response.html, test-results/evidence/PAC-026/screenshot.png, test-results/evidence/PAC-026/video.webm
- AI triage: [data, medium confidence, local-rules] The error text points to missing, duplicate or invalid test data. Next step: Verify the case data and target record before rerunning.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
