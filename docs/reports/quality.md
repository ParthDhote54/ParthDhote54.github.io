# Engineering quality review · 16 December 2026

This is an agent self-review from the requested hiring perspectives, not an independent human endorsement. The implementation runs locally. Java source is standardized with google-java-format and frontend source with Prettier. It has not been publicly deployed or established as production-proven.

## Executed verification

- Maven `verify`: **13 tests passed**, including real PostgreSQL Testcontainers migration, persistence and durable quota verification. Service/validation, API security boundaries, content contracts, approved-file resume downloads, cached GitHub state and preservation after a simulated network outage are covered. No skipped database integration gate.
- Frontend Vitest: **3 contact workflow tests passed**. TypeScript strict checking, ESLint and production build passed. Browser rendering, rather than broad mocked component snapshots, covers the other pages.
- Playwright: **6 end-to-end tests passed**, including a final clean-server run after formatting and dependency updates. Covers discovery, simulation state, direct route reload, theme persistence, keyboard mobile navigation, contact failure, resume absence and verified external destinations. All requested widths (360, 390, 768, 1024, 1440, 1920) were checked for overflow. A separate production matrix passed 43 checks across all seven pages and the open mobile menu.
- Full stack: synthetic browser submission against Spring and PostgreSQL returned **201 RECEIVED**, `emailDelivered: false`; saved-message UI verified. See `full-stack.json`. No external email was sent.
- axe: **28 page/viewport/theme scans, zero reported WCAG A/AA violations**, across seven routes at 390px/1440px in dark and light themes. See `accessibility.json` and `light/accessibility.json`. This is automated coverage, not a WCAG certification or full assistive-technology audit.
- npm production audit after React Router 7.18.7 and Zod 4.6.7 updates: **zero known vulnerabilities** at scan time. See `npm-audit.json`. This does not establish zero vulnerabilities in the full Java/container dependency chain.
- Seven routes prerendered as HTML. Domain-specific canonicals and sitemap are generated only when SITE_URL is configured.
- Local production-container checks passed all seven direct routes, CSP-protected theme interaction, contact persistence, the JavaScript-disabled privacy guard, and the owner-approved PDF download. API and browser download bytes match the original resume. Fresh PostgreSQL initialization verified the restricted application role separately.

## Measured performance

Local production build, Chrome headless, Lighthouse default mobile emulation and simulated throttling. These are laboratory observations on this machine, not real-user percentiles or hosted performance guarantees.

| Measure | Initial preview | Refined preview | Final Docker build |
|---|---:|---:|---:|
| Performance | 66 | 79 | **92** |
| Accessibility | 100 | 100 | **100** |
| Best practices | 100 | 100 | **100** |
| SEO | 100 | 100 | **100** |
| LCP | 3.1 s | 2.6 s | **2.6 s** |
| Total blocking time | 1,730 ms | 730 ms | **260 ms** |
| CLS | 0 | 0 | **0** |

The initial main JavaScript chunk was about 450 kB uncompressed; the refined chunk is about 332 kB (106 kB gzip). Animation code moved into the contact route, preserving a purposeful saved-state transition without loading it on the homepage. Routes are split, images are WebP/lazy-loaded, fonts are self-hosted, and nginx enables compression/cache headers.

The requested 95+ mobile performance and ≤2.5 s LCP targets remain unmet. INP was not measured in field data; TBT must not be presented as INP. Remaining work: reduce initial framework/content cost, supply responsive screenshot variants, and measure the actual HTTPS deployment under representative devices. An earlier production run scored 96 with 120 ms TBT and 2.7 s LCP; the final run scored 92. This variation is retained rather than selecting the best result. Raw runs: `lighthouse-mobile.json`, `lighthouse-mobile-final.json`, `lighthouse-production.json`, `lighthouse-production-final.json`.

## Two visual refinement passes

Pass 1 inspected actual mobile and desktop captures of the homepage, articles and contact page. The capture process initially missed off-screen lazy images; it was corrected to load/decode images before full-page capture. Native smooth scrolling interfered with automated scenario clicks; removing it made interactions predictable. Mobile diagram nodes became more compact and icon/scenario targets grew.

Pass 2 captured all seven routes in both themes at mobile/desktop widths, inspected overview sheets and article layouts, and scanned contrast/overflow. The articles retain readable text, source scope, diagrams, full-size screenshot access and a keyboard-accessible table of contents. The light palette preserves hierarchy without recoloring actual project evidence. Full captures are in `screenshots` and `light/screenshots`; overview sheets are review aids, not product assets.

Final production checks also corrected nginx's internal-port directory redirect and a one-pixel open-menu overflow at 360px. Resume and LinkedIn shortcuts are available in the hero, and resume navigation remains available on compact layouts. A 1200×630 PNG sharing preview is included; release builds make its URL absolute when SITE_URL is supplied.

## Hiring perspective review

CTO, 30 seconds: engineering focus and early-career status are visible quickly. Independent financial, AI and payment examples convey useful breadth. All three public source destinations are linked; the two application projects also link recorded demos.

Recruiter: education, May 2027 graduation, target opportunities, GitHub, LinkedIn and contact are easy to find. The owner-approved December 3 FDE/Backend resume is available as an actual PDF download; direct email remains an alternative.

Senior Java engineer: transaction, ownership, uniqueness and recovery distinctions are explicit. The portfolio itself demonstrates validation, migrations and real PostgreSQL tests. Public original project source is linked for implementation-level inspection.

Founding AI engineer: the case study separates relevance, mandatory eligibility and evidence quality. Small synthetic results and unverified live model quality are acknowledged. There is no invented traction or employment history.

Product designer: coherent typography, controlled accent, real evidence and restrained motion. The visual system adapts to mobile and light mode. Some article structure is repetitive because each project follows the requested assessment outline.

Security engineer: narrow public surface, bounded input, durable rate limiting, safe storage and explicit acceptance semantics. Production proxy/TLS, encrypted backups and full dependency/container scanning still need deployment validation.

## Scores

| Area | /10 | Basis and limitation |
|---|---:|---|
| First impression | 8 | Distinct editorial identity; mobile work sits below the hero walkthrough |
| Visual professionalism | 8 | Consistent dark/light system and inspected real captures |
| Candidate positioning | 8 | Clear early-career backend/applied AI focus |
| Technical credibility | 8 | Source-scoped claims and honest failure boundaries |
| Engineering depth | 7 | Meaningful case studies; public source available; the original suites were not rerun during this build |
| Evidence quality | 7 | Real captures and documented audits; historical project suites not rerun here |
| Content clarity | 8 | Explicit constraints and limitations; long articles could be edited further |
| Mobile experience | 8 | Six widths, keyboard menu, adapted layout; long technical reading remains dense |
| Accessibility | 8 | Zero automated violations; manual screen reader testing outstanding |
| Performance | 8 | Final mobile 92; earlier production 96; LCP remains slightly above target |
| Maintainability | 8 | One content source, feature packages, formatted code, modest infrastructure |
| Security | 7 | Tested application boundaries; production environment review outstanding |

## Owner configuration / release gates

Actual production domain/TLS, optional email notification workflow, hosted CI execution, and deployment-specific backup/forwarding checks. No hosting was purchased, domain registered, or public site published. Docker build status is recorded in `deployment-validation.md` separately from the passing native application verification.
