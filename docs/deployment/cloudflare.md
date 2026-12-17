# Cloudflare frontend, Render Java API, Neon PostgreSQL

The existing React application and eight prerendered routes are preserved. GitHub remains source control, Cloudflare serves static frontend files over HTTPS, Render runs the Java application, and Neon holds PostgreSQL data. No Cloudflare Worker script, Containers, Functions, R2, KV, D1 or paid compute is configured.

## Evaluated on 17 December 2026

Cloudflare [recommends Workers Builds for new Git-connected applications](https://developers.cloudflare.com/pages/get-started/git-integration/). Workers Static Assets is a suitable script-free alternative: static requests are [free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/); the Free plan allows [20,000 assets, 25 MiB each](https://developers.cloudflare.com/workers/platform/limits/) and [3,000 build minutes/month, one concurrent build, 20-minute timeout](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/).

The owner requested a `pages.dev` address and terminal-only deployment, so this release uses **Cloudflare Pages Direct Upload through Wrangler plus GitHub Actions**. Pages Free allows [500 builds/deploys per month, 20,000 files and 25 MiB per asset](https://developers.cloudflare.com/pages/platform/limits/). The existing build is about 2.3 MB with fewer than 100 files; `audit:public` enforces the asset limits. GitHub Actions build minutes have their own account quota. Remain on Free and allow builds to fail at a quota boundary rather than enable billing.

`frontend/wrangler.jsonc` configures Pages. `frontend/wrangler.workers.jsonc` preserves the evaluated Workers-only alternative; it has no JavaScript entry point and invokes no Worker code. The official Wrangler CLI initially attempted automatic delegation to Workers when creating a new Pages project. The requested Pages project was then created directly. A failed delegation is not a successful public deployment and is not used for this release.

## Production build and routing

From `frontend`, set public build variables to the verified origins:

```powershell
$env:SITE_URL='https://parthdhote.pages.dev'
$env:VITE_API_BASE_URL='https://parth-portfolio-api-t93g.onrender.com'
npm ci
# Linux CI only; Windows builds use installed Chrome.
npx playwright install --with-deps chromium
npm run build:cloudflare
npx wrangler pages deploy dist --project-name parthdhote --branch main
```

The Cloudflare build wraps the established `npm run build`; it does not change component design, fonts, content or animation implementation. Required origins must be HTTPS without credentials, paths or query strings. They are public configuration, never secrets. The build generates exact-origin CSP, static security headers, cache rules, canonical URLs, social metadata and sitemap. Only hashed `/assets/` files get immutable caching; HTML revalidates.

All eight existing routes retain their prerendered HTML. Only the Cloudflare artifact removes the GitHub-specific top-level `404.html`; Pages' [native SPA fallback](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering) then handles unknown navigation. No catch-all `_redirects` rewrite is needed. The original GitHub Pages build and workflow are retained unchanged.

Public content, projects, coding achievements, visuals, fonts and the approved resume remain static. The About resume link uses the static PDF immediately while the API is slow or unavailable. Optional API reads have bounded timeouts; no artificial keep-alive pings are used. A timed-out contact POST is explicitly unconfirmed and is never automatically retried; the message stays in the form. This matters because a timed-out request can still have committed on the backend.

## Render and Neon

Reuse an existing portfolio service/database if found; do not repurpose unrelated resources. A new service must explicitly use `plan: free`, Docker build `backend/Dockerfile`, repository root as context, and health endpoint `/actuator/health`. No Spring business logic is replaced.

Render public configuration:

- `PORT=10000`, `SERVER_ADDRESS=0.0.0.0`, `API_DOCS_ENABLED=false`.
- `ALLOWED_ORIGIN=https://parthdhote54.github.io,https://parthdhote.pages.dev` during migration. Exact origins only, no wildcard Pages previews and no credentialed CORS.
- `DB_URL=jdbc:postgresql://<verified-neon-endpoint>/<database>?sslmode=require`, `DB_USER`, `DB_PASSWORD` stored only in Render environment secrets. Never in Vite variables, source files, artifacts or logs.

`render.yaml` leaves ALLOWED_ORIGIN operator-controlled so importing a Blueprint cannot silently overwrite an existing allowlist. The Java change only parses/validates multiple exact origins for reversible migration; tests reject hostile suffixes and arbitrary previews.

Render Free [sleeps after 15 idle minutes and can take about a minute to wake](https://render.com/docs/free), with 750 instance hours shared per workspace. Existing services share that quota; no unrelated service is modified or paused. Neon must remain on Free with scale-to-zero enabled; consult its current [Free plan limits](https://neon.com/docs/introduction/plans) and account usage before enabling capacity. Persistent contact/cache data lives in Neon, not Render's ephemeral filesystem. Do not reset an existing schema or change existing migration checksums.

## Automatic GitHub deployment and safe cutover

The Cloudflare Direct Upload project does not require a browser Git installation. Cloudflare [supports Wrangler deployments from CI](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/). `.github/workflows/deploy-cloudflare.yml` builds, checks, tests, audits and deploys pushes to **`deployment/cloudflare`**. It deploys them as Pages' production branch `main`. This separation intentionally leaves GitHub's existing `main` branch and its Pages workflow untouched.

GitHub repository variables (public): `CLOUDFLARE_SITE_URL`, `CLOUDFLARE_API_BASE_URL`, `CLOUDFLARE_ACCOUNT_ID`. Repository secret: `CLOUDFLARE_API_TOKEN`, restricted to Pages Edit on the one Cloudflare account. Never upload Wrangler's local OAuth token or refresh token to CI. No workflow uses `pull_request_target` or sends production credentials to fork builds.

Publishing updates:

```powershell
git switch deployment/cloudflare
# Review the change, commit it, then:
git push origin deployment/cloudflare
```

GitHub Pages at `https://parthdhote54.github.io` stays available. Do not delete it, disable its workflow, redirect its traffic, or remove its CORS origin until the Cloudflare production URL, backend/Neon persistence and automatic deployments are verified. Rollback Cloudflare by redeploying the last known-good artifact/version. No destructive Git reset or database rollback is part of this migration.

## Validation

`npm run build:cloudflare` runs `scripts/audit-public.mjs` against exactly `dist`: secret patterns, prohibited credential/archive/source-map artifacts, symlinks and size/count limits. The approved public resume and existing project evidence are deliberately included. No `.env`, DB dump, logs, local CLI configuration or API token belongs in `dist`.

`scripts/check-cloudflare.mjs` tests all routes, CSP, fonts/layout assets, static resume checksum, backend-unavailable rendering and simulated contact acceptance locally. `docs/reports/cloudflare-local.json` distinguishes simulated checks from real cloud verification. Public verification must separately report actual health/CORS responses and an explicitly synthetic contact submission; successful static deployment alone does not establish backend connectivity.

## Current deployed state

Verified production frontend: https://parthdhote.pages.dev . API: https://parth-portfolio-api-t93g.onrender.com . Neon project: `empty-unit-46673011` (`engineering-portfolio`), PostgreSQL 16, Free. Application traffic uses the pooled `portfolio_app` connection; Flyway uses a separate direct owner connection through `MIGRATION_DB_URL`, `MIGRATION_DB_USER` and `MIGRATION_DB_PASSWORD`. Both use TLS.

Render service `srv-dci1kdqfngtc73e8mcr0` is Free, deploys branch `deployment/cloudflare`, and automatically deploys commits affecting `backend/**`, `content/**` or `render.yaml`. Cloudflare repository variables are configured. `CLOUDFLARE_DEPLOY_ENABLED` is `true`. An actual workflow attempt passed the build/audit but could not publish: GitHub currently reports no repository/environment secrets and supplied an empty token to the runner. Save a durable account-scoped Pages Edit API token as the encrypted GitHub repository secret `CLOUDFLARE_API_TOKEN`, then rerun the workflow on `deployment/cloudflare`. The local Wrangler OAuth session is deliberately not exported to GitHub. Manual CLI deployment is already live and verified. See the [deployment report](../reports/cloudflare-deployment.md).
