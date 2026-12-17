# The paper cannot be configured, uploaded and submitted

| | |
| --- | --- |
| Case | ADM-32/33/34/35/36/044/045/047 |
| Role | admin |
| Severity | Critical (S1) |
| Defect ID | DVS-MX8OQWLH-OT81 |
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
