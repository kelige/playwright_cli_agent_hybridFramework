# Packet submission or its guards fail

| | |
| --- | --- |
| Case | SCN-30/31/32/33/34 |
| Role | scanner-operator |
| Severity | Critical (S1) |
| Defect ID | DVS-MWN6D53F-KL52 |
| Verdict | Not a bug |
| Confidence | high |

## What is wrong, in plain words

The application refused the action because the previous processing step had not finished yet. That is correct behaviour for a pipeline; the test moved on before the work was done. Add a wait for the real completion signal instead of a fixed delay.

## Evidence

No visual evidence was captured for this defect, which is why it is not confirmed.
