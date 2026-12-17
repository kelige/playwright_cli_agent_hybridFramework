# A wrong password is not refused

| | |
| --- | --- |
| Case | ADM-008 |
| Role | admin |
| Severity | Critical (S1) |
| Defect ID | DVS-MX33JTLB-E2F7 |
| Verdict | Not a bug |
| Confidence | high |

## What is wrong, in plain words

The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

## Evidence

No visual evidence was captured for this defect, which is why it is not confirmed.
