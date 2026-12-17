# The marking scheme cannot be created and frozen

| | |
| --- | --- |
| Case | ADM-37/38/056 |
| Role | admin |
| Severity | Critical (S1) |
| Defect ID | DVS-MX8OQWP1-UEXV |
| Verdict | Confirmed application bug |
| Confidence | high |

## What is wrong, in plain words

The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception.

## Evidence

The following prove the behaviour. Open them first:

- `screenshot.png`
- `video.webm`

- `ai-triage.json` (supporting detail)
- `defect.txt` (supporting detail)
- `response.html` (supporting detail)
