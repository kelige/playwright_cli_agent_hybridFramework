# BUG_DVS — Defect Log

### DVS-MXPPP0MP-9S3W — The moderation and report chain cannot complete

- Date: 2026-12-16T05:50:39.217Z
- Role: chief
- Area: moderation
- Severity: S1
- Test case: CHF-40/41/42/43
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: source -> operation -> approve -> moderation report submitted
- Actual: moderation selection: expected 200, got 404 - {"detail": "Batch not found"}
- Evidence: test-results/evidence/CHF-40-41-42-43/defect.txt, test-results/evidence/CHF-40-41-42-43/response.html, test-results/evidence/CHF-40-41-42-43/screenshot.png, test-results/evidence/CHF-40-41-42-43/video.webm
- AI triage: [data, medium confidence, local-rules] The error text points to missing, duplicate or invalid test data. Next step: Verify the case data and target record before rerunning.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
