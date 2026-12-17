# BUG_DVS — Defect Log

### DVS-MXPPM7ZS-LGI3 — An evaluator can create Chairman nominations

- Date: 2026-12-16T05:48:28.792Z
- Role: chairman
- Area: Nomination integrity
- Severity: S1
- Test case: CHM-102
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 401 or 403; no nomination is created
- Actual: expect(received).toContain(expected) // indexOf

Expected value: 428
Received array: [401, 403, 404, 422]
- Evidence: test-results/evidence/CHM-102/defect.txt, test-results/evidence/CHM-102/response.html, test-results/evidence/CHM-102/screenshot.png, test-results/evidence/CHM-102/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPMDJI-P3J5 — Duplicate email with case or whitespace creates a second chief

- Date: 2026-12-16T05:48:35.982Z
- Role: chairman
- Area: Chief master
- Severity: S2
- Test case: CHM-059
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: Either refused as duplicate or normalised, with only one profile
- Actual: expect(received).toHaveLength(expected)

Expected length: 1
Received length: 2
Received array:  [{"availability": [], "available_from": null, "available_to": null, "chief_id": null, "chief_name": null, "custom_fields": {}, "daily_capacity": 20, "department": "CSE", "designation": "", "display_name": "Pending Chief mxpplypt", "email": "pending.dup.mxpplypt@example.com", "employee_id": "", "employment_details": {}, "employment_type": "permanent", "evaluator_code": "EV-C66875DC", "expertise": [{"id": "3751af0f-928b-40af-ab9c-70d9a3098a58", "level": 3, "subject_code": "DVSOQ0SXMS1", "subject_id": "799040d2-0726-4e82-9b69-fa0ea74e9016", "subject_name": "Scale Subject 1 OQ0SXM", "verified": false, "years_experience": 10}], "face_enrolled": false, "face_enrolled_at": null, "face_model_version": "", "face_status": "not_enrolled", "grade": "chief", "id": "4f335108-13f5-4b70-9d6d-4d4345d8c17c", "institution_name": "DVS Automation Institute", "is_system_ai": false, "last_identity_verified_at": null, "login_enabled": false, "mobile": "", "qualification": "", "status": "active", "team_count": 0, "user_id": null, "version": 1, "years_experience": 10}, {"availability": [], "available_from": null, "available_to": null, "chief_id": null, "chief_name": null, "custom_fields": {}, "daily_capacity": 20, "department": "CSE", "designation": "", "display_name": "Pending Chief mxpplypt", "email": "pending.dup.mxpplypt@example.com", "employee_id": "", "employment_details": {}, "employment_type": "permanent", "evaluator_code": "EV-9D8823E0", "expertise": [{"id": "47e6ee1b-f588-4b73-97e7-afb45ad142cb", "level": 3, "subject_code": "DVSOQ0SXMS1", "subject_id": "799040d2-0726-4e82-9b69-fa0ea74e9016", "subject_name": "Scale Subject 1 OQ0SXM", "verified": false, "years_experience": 10}], "face_enrolled": false, "face_enrolled_at": null, "face_model_version": "", "face_status": "not_enrolled", "grade": "chief", "id": "b65a6612-7a59-48cc-b9c4-e509c2cc68fc", "institution_name": "DVS Automation Institute", "is_system_ai": false, "last_identity_verified_at": null, "login_enabled": false, "mobile": "", "qualification": "", "status": "active", "team_count": 0, "user_id": null, "version": 1, "years_experience": 10}]
- Evidence: test-results/evidence/CHM-059/defect.txt, test-results/evidence/CHM-059/response.html, test-results/evidence/CHM-059/screenshot.png, test-results/evidence/CHM-059/video.webm
- AI triage: [data, medium confidence, local-rules] The error text points to missing, duplicate or invalid test data. Next step: Verify the case data and target record before rerunning.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPMJCE-20BH — Can_nominate does not flip to false after a nomination

- Date: 2026-12-16T05:48:43.502Z
- Role: chairman
- Area: Nomination integrity
- Severity: S2
- Test case: CHM-106
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: The row keeps nomination_id and reports can_nominate false
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: "false"
Received: "true"
- Evidence: test-results/evidence/CHM-106/defect.txt, test-results/evidence/CHM-106/response.html, test-results/evidence/CHM-106/screenshot.png, test-results/evidence/CHM-106/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
