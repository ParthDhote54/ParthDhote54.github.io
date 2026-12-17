> Historical local project report. Public source and current documentation: https://github.com/ParthDhote54/VerifiAI . Earlier missing-publication notes describe the original package, not the current portfolio.

# Before and after comparison

| Check | Preserved tag at `89bd509` | Corrected workspace |
| --- | --- | --- |
| Java | 19 unit plus 10 PostgreSQL integration passed | 20 unit plus 10 PostgreSQL integration passed |
| Python | 30 passed with isolated pgvector, one live skipped | 37 passed with pgvector, one live skipped |
| Frontend | 9 Vitest passed on retry, lint and build passed | 9 Vitest, lint and production build passed |
| Chrome | 3 passed after isolated origin configuration | 4 passed against the corrected stack, including session timer, keyboard and device widths |
| Fresh preference and decision cases | 11/19 passed. 6 preference and 2 eligibility failures | 19/19 passed on the patched runtime |
| Fresh ranking challenge | Two personas recovered 3/3 positives in every top-five arm. Three mandatory failures excluded and one missing stipend unresolved | Same test reran on the patched stack. Hard outcomes passed |
| Cold BGE | First case failed in all five configurations. Later cases completed | Startup warms the model. Fresh-index held-out replay succeeded on both corrective builds |
| Frozen held-out | Warm replay completed 70 outputs with the published scores. Stored status incorrectly flagged regression against partial prior run | Same quality results and no errors. Both corrected runs stored `SUCCEEDED` |
| Frozen critical | 110 passed, 53 claims and 14 combined tamper checks | 110 passed with the same counts. Development and calibration also completed for all 140 frozen cases |
| Historical two-persona cohort | 50% and 80% hybrid P@10. Initial 19 accepted, 23 uncertain, 213 rejected. Pune only returned three | Cohort and result counts reproduced on the patched runtime |
| App, archive and feedback | Full-system script completed with saved reports, scoped feedback and persistent history | Full workflow and evidence checks passed again on the patched runtime |
| Recovery and backup | Tagged restore reproduced 12 table digests and schema objects. Two enum check deparse differences had identical tested results | Matched 12 tables and schema objects. FastAPI, PostgreSQL and business restart checks passed |
| Python semantic dependencies | 42 advisories in installed Pillow 12.3.0 | Compatible update. Zero known advisories across 48 scanned Python packages. BGE probe vectors and fixed benchmark match |
| Supported patch and hosted identity | Two Spring MVC advisories open. Local Basic accounts | Open |

Baseline challenge (`raw/rc1-challenges.json` in original project) · Patched challenge (`raw/patched-challenges.json` in original project) · Patched two-persona cohort (`raw/patched-two-persona.json` in original project) · Patched held-out (`raw/patched-held-out.json` in original project) · Patched critical suite (`raw/patched-critical.json` in original project) · Database review (`database-and-recovery-review.md` in original project) · Execution record (`verification-commands.md` in original project)

## Tagged browser captures

- Desktop overview (`screenshots/overview.png` in original project) and 390-pixel overview (`screenshots/mobile-overview.png` in original project) show the synthetic demonstration and explicitly labelled sample decision.
- Candidate workspace (`screenshots/candidate-workspace.png` in original project) and decision inspector (`screenshots/decision-inspector.png` in original project) show a real saved preference and exact listing snapshot.
- Evaluation dashboard (`screenshots/evaluation-dashboard.png` in original project) displays the warm run. The reference was a partial run, which produced the disputed `Regression` badge. The chart and first two visible rows agree with the raw stored result after rounding.

The corrected dashboard (`screenshots/corrected/evaluation-dashboard.png` in original project) displays the successful replay. The signed-in mobile workspace (`screenshots/corrected/mobile-candidate-audit.png` in original project) shows the 390-pixel layout checked in Chrome.
