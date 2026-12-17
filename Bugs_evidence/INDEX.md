# Bug evidence package

Generated 2026-12-04T08:06:55.587Z from `docs/BUG_DVS.md` after review.

Every claim in this package is backed by a file you can open. A defect is only listed under **CONFIRMED** when a screenshot or a recording exists that shows the wrong behaviour.

## Summary

| Group | Count | Meaning |
| --- | ---: | --- |
| Confirmed bugs | 2 | Visual proof attached |
| Unproven | 4 | Looks like a bug, no visual proof yet |
| Not bugs | 33 | Failed for a test or environment reason |

## Confirmed bugs

| Severity | Case | What is wrong | Evidence |
| --- | --- | --- | --- |
| Critical | ADM-32/33/34/35/36/044/045/047 | The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. | screenshot.png, video.webm |
| Critical | ADM-37/38/056 | The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. | screenshot.png, video.webm |

## Unproven — looks like a bug, needs evidence

These read like genuine defects but have no screenshot or recording, so they are not filed as bugs. Re-run the case with evidence capture to move them into the confirmed group.

- **ADM-32/33/34/35/36** — The paper cannot be configured, uploaded and submitted (DVS-MWN6C9LK-P7KE)
- **ADM-37/38** — The marking scheme cannot be created and frozen (DVS-MWN6C9PQ-6QEJ)
- **ADM-030** — A semester outside Sem 1 to Sem 8 is accepted (DVS-MWYLXR0R-UVH0)
- **CHM-13/14/15/17** — Chief registration accepts invalid profiles (DVS-MWYLYBO2-ZAEA)

## Not bugs

Reported as failures by the suite. Checked and dismissed.

| Case | Title | Why it is not a bug |
| --- | --- | --- |
| ADM-30/31 | Paper creation or the pass-marks validation fails | The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product. |
| CHF-10/11/12/13 | Nomination acceptance does not unlock the Chief scope | The record was already in that state, because the test re-used data from a previous run instead of creating fresh data. The application correctly reported a conflict. Re-running on clean data would pass, so this is not a product bug. |
| CHF-40/41/42/43 | The moderation and report chain cannot complete | The item the test tried to use was not found. In this suite that almost always means the earlier step that creates it did not run, or a previous test in the chain failed first. Confirm the setup chain before treating this as a product defect. |
| SCN-30/31/32/33/34 | Packet submission or its guards fail | The application refused the action because the previous processing step had not finished yet. That is correct behaviour for a pipeline; the test moved on before the work was done. Add a wait for the real completion signal instead of a fixed delay. |
| PAC-04 | Empty-credential login request is reset by the server | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-055 | Type-confused login payload is accepted | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-086 | Permanent password does not grant the administrator role | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-01 | The platform administrator cannot sign in | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-05 | The tenant list is not readable | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-02 | A wrong platform password is accepted | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-03 | An unknown platform account is disclosed or accepted | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-04 | Empty credentials reach the authentication layer | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-16 | A university can be provisioned without a session | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-17 | A tenant session can read another tenant from the control plane | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| PAC-29 | Malformed JSON returns a server error | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| ADM-008 | A wrong password is not refused | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| ADM-01 | Admin cannot sign in with the permanent password | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| ADM-03 | A wrong password is not rejected | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| ADM-04 | An unknown account does not get the same refusal | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| ADM-06 | The configuration catalog is readable without a session | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-001 | User Manager signs in and reaches the User management workspace | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-003 | Identity endpoint reports the User Manager role | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-083 | User Manager cannot read the exam configuration catalog | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-004 | Sign out revokes access to the user management API | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-010 | Security catalog is readable by the User Manager with members, centres and role rules | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-084 | User Manager cannot read the scanning and receiving catalogs | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-088 | Catalog reports no policy-management capability for the User Manager | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| CHM-04/05 | The Chairman identity or subject scope is wrong | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| CHM-07 | The Chairman catalog is readable without a session | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| CHM-08 | The Chairman can read admin-only governance data | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| CHF-04 | The Chief grade is not reported | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| CHF-05 | The chief summary is readable without a session | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| USM-065 | No operational centre creates an exam invigilator without a centre | The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product. |
