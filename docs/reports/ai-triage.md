# AI failure triage

- Date: 2026-11-30
- Source: PAC-022 and PAC-023 captured test evidence
- Provider status: Automated API triage unavailable; `DVS_AI_TRIAGE` is not enabled and `DVS_AI_API_KEY` is unset.
- Method: In-session AI review of the documented case expectations and captured assertion output.
- Failures: 2

Advisory only. Verify each finding against the live console before changing product code.

| Test | Category | Likely cause | Next step | Confidence |
| --- | --- | --- | --- | --- |
| PAC-022 | product-defect | Back and Forward did not return the console to University management; missing URL and session checkpoints leave routing cause uncertain. | Rerun while recording URL, page state, and session state after each history action. | low |
| PAC-023 | product-defect | The platform document title uses the same value as the tenant workspace, despite the case requiring a distinct control-plane title. | Confirm branding requirement and set a control-plane-specific document title. | medium |
