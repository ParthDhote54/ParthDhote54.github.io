# Evidence inventory · 16 December 2026

Discovery inspected sibling repositories without modifying them. No environment files, credentials, outreach messages or customer payloads were copied. Page copy omits phone numbers; the owner-approved PDF is served unaltered. Candidate identity and education come from the user brief and the existing resume Markdown. Email and LinkedIn appear in that professional resume.

| Project | Sources inspected | Public content boundary |
|---|---|---|
| ReconGuard | `recruitment-package/evidence/claim-validation.md`, public architecture, recruitment README, screenshots, Java source | Independent financial extension with inherited VerifiAI foundations. Synthetic challenge 36/39 → 39/39; separate 10-case and 11-check suites. No production ERP claim. |
| VerifiAI | README, audit before/after, benchmark reproduction, final audit, Maven manifest and real decision inspector | 110 frozen critical checks, 11/19 → 19/19 fresh challenges, 53 claims, 14 combined tamper probes. Synthetic, small fixture; preserve cold-index failure and release gates. |
| Webhook | README, guarantees, release validation, sandbox guide, atomic rollback regression source, sanitized SQL evidence capture | Independent Stripe sandbox integration. Database uniqueness is not exactly-once external execution. |
| db-scheduler | Public GitHub PR #976 on 2026-12-16 | Open. No reviews visible at discovery; do not claim accepted or merged. Runtime integration refreshes status hourly. |

Local source roots were `ReconGuard AI`, `VERIFIAI`, and `Stripe Inbox for Spring Boot` under the parent projects directory. These are not bundled or modified. Screenshots were inspected before reuse, then converted to WebP with Pillow. No images were generated or reconstructed.

Public sources: [ReconGuard](https://github.com/ParthDhote54/ReconGuard-AI), [VerifiAI](https://github.com/ParthDhote54/VerifiAI), [PR #976](https://github.com/kagkarlsson/db-scheduler/pull/976), [webhook repository](https://github.com/ParthDhote54/stripe-inbox-spring-boot-starter).

Verification notes and remaining configuration:

- The local ReconGuard and VerifiAI checkouts have no configured remote, but final public-profile verification located both public repositories and their recorded demos. The live content now links to those verified destinations.
- Recorded GitHub demonstrations are verified for ReconGuard and VerifiAI. No hosted interactive production demo is claimed.
- The owner explicitly approved the December 3 FDE/Backend resume from the ReconGuard recruitment package on 2026-12-16. That exact PDF is included under `content/profile`, mounted read-only, and served through the resume download API. No PDF contents were edited.
- No domain, public hosting, SMTP notification provider, or hosting account selected. No external deployment performed.
- Project reports are historical evidence, not tests rerun against the original repositories during this portfolio build.
- Live production use, employment, external adoption and model quality are not inferred.

Dependency verification: Spring's [system requirements and stable versions](https://docs.spring.io/spring-boot/system-requirements.html) listed 3.5.16 as stable; Java 21/Maven were installed. The chosen Spring 3.5 / springdoc 2.8 combination compiled and passed integration verification. npm resolved exact pinned dependencies into `frontend/package-lock.json`; Node 24 satisfies [Vite's supported Node requirements](https://vite.dev/guide/). Compatibility is evidenced by actual builds and tests, not just version labels.
