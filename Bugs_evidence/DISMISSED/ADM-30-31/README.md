# Paper creation or the pass-marks validation fails

| | |
| --- | --- |
| Case | ADM-30/31 |
| Role | admin |
| Severity | Critical (S1) |
| Defect ID | DVS-MWN6C9DS-02NO |
| Verdict | Not a bug |
| Confidence | high |

## What is wrong, in plain words

The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product.

## Evidence

The following prove the behaviour. Open them first:

- `screenshot.png`
- `video.webm`

- `ai-triage.json` (supporting detail)
- `defect.txt` (supporting detail)
- `response.html` (supporting detail)
