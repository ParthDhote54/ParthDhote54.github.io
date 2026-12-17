# Verified deployment · 17 December 2026

Frontend: https://parthdhote.pages.dev . Current verified direct-upload release: https://6e605ee0.parthdhote.pages.dev . Backend health: https://parth-portfolio-api-t93g.onrender.com/actuator/health . Render deployment `dep-dci1luutlv9c73cs5oqg` is live on the Free plan. Neon project `empty-unit-46673011` is Free with PostgreSQL 16 and a 0.25 CU compute. No paid services or Cloudflare Containers were enabled.

The existing React application, three project showcases, coding achievements, graphics, animations, branding, fonts and approved PDF were preserved. Deployment changes add Cloudflare headers/build configuration, exact production origins, a static resume fallback during API startup, an explicit contact timeout message and trailing-slash route metadata normalization. The Java application remains on Render; its only application changes are exact multi-origin CORS and separate Flyway connection configuration.

## Verification

- Eight public routes return HTTP 200, including direct project navigation. Correct titles, all observed images/scripts/styles and three font families loaded; zero runtime or asset failures. Theme switching passed. [Static results](cloudflare-public-static.json).
- Public Pages SPA fallback, mobile/desktop widths, exact API CSP, security headers, approved PDF hash and backend-unavailable navigation passed. Contact failure preserves input without claiming success. The acceptance in this particular resilience check was simulated. [Resilience results](cloudflare-local.json).
- Nine GET endpoints, including real API health, passed. CORS allows Pages and the retained GitHub Pages origin; hostile and arbitrary preview origins return 403. Backend resume matches the approved public PDF. Project recovery visualization and coding snapshot modal passed. One real synthetic contact submission returned 201 with emailDelivered=false; a separate read-only database query confirmed its receipt is stored with RECEIVED status. [Live connectivity results](cloudflare-live-connectivity.json).
- Frontend type check, lint and nine unit tests passed. [Hosted verification](https://github.com/ParthDhote54/ParthDhote54.github.io/actions/runs/50114884841) passed 14 backend tests including Testcontainers, nine frontend tests, seven browser tests and build/audit checks. Local Docker-dependent tests could not run because the local Docker engine returned an error; hosted integration tests passed.
- Public artifact audit: 55 files, 2,305,946 bytes, largest asset 359,081 bytes, zero secret-pattern findings. Exact comparison against known Neon database and Neon/Render/Wrangler CLI credentials found zero matches across 187 tracked files and 55 public artifacts. This is a scoped audit, not a guarantee against every possible secret pattern.

## Source and automatic deployments

Source branch: [deployment/cloudflare](https://github.com/ParthDhote54/ParthDhote54.github.io/tree/deployment/cloudflare). Render automatically deploys backend/content/manifest changes from this branch. Cloudflare's GitHub Actions workflow and public repository variables are configured, and `CLOUDFLARE_DEPLOY_ENABLED=true`. The owner reported saving the API token, but GitHub's repository and environment secret APIs both returned zero secrets. [Automatic release attempt](https://github.com/ParthDhote54/ParthDhote54.github.io/actions/runs/50115430620) passed type checks, lint, nine tests, the production build and artifact audit, then failed at publish because the runner received an empty `CLOUDFLARE_API_TOKEN`. Publishing remains blocked until that secret is present in this exact repository. No secret values were displayed. Local Wrangler OAuth works and performed the verified deployment; its tokens are not copied to CI.

The original https://parthdhote54.github.io remains built and available. Remote main remains at `6282f7a0593aa69f9156ee6ba9f53c064379ace5`; the GitHub Pages workflow has not been modified or disabled. No destructive Git commands were used.

## Neon setup changes

Installed official project-scoped Neon and neon-postgres skills, their lockfile, and an OAuth-only Neon MCP server entry. Existing global configuration, local application environment and Java/JPA/Flyway stack were preserved. The MCP configuration is installed; an MCP tool session was not exercised. All tooling, resource and credential-handling changes are recorded in [Neon tooling changes](neon-tooling-changes.md).

Free Render services sleep after inactivity, and free quotas are shared with other services in the workspace. Static content and the resume stay available while the API wakes. No keepalive task or paid upgrade was configured. Contact messages are stored in Neon; notifications are not configured, and the UI accurately reports this.
