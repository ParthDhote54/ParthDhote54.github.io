# Run and deploy

## Local Compose

Requires Docker Desktop/Engine, Compose and internet access for the first image build. From repository root:

```powershell
Copy-Item .env.example .env
# Set DB_PASSWORD and POSTGRES_PASSWORD to different strong random values in .env.
docker compose up --build -d --wait
```

Open http://localhost:8088. The PostgreSQL development port is 55432. It is loopback-only and configurable with DB_PORT. Both application containers run as non-root. Persistent data uses the named `postgres_data` volume. `docker compose down` preserves that volume.

## Native development

Requires Java 21, Maven 3.9, Node 24, Chrome on Windows and Docker for the database/tests:

```powershell
docker compose up -d db
$env:DB_PASSWORD='the-password-from-your-local-env-file'
$env:API_DOCS_ENABLED='true'
$env:RESUME_PATH=(Resolve-Path 'content/profile/Parth-Dhote-FDE-Backend-2026-12-03.pdf').Path
mvn -f backend/pom.xml spring-boot:run
```

In another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Spring uses http://127.0.0.1:18081. Vite proxies API calls; it is not the production server. The approved December 3 PDF is already mounted read-only by Compose. Native development sets its absolute RESUME_PATH as shown above. To change versions, replace the approved artifact and update the content metadata and Compose mount together.

## Validation

```powershell
mvn -f backend/pom.xml verify --batch-mode
cd frontend
npm ci
# Linux/CI: npx playwright install --with-deps chromium
npm run check
npm run lint
npm test
npm run test:e2e
npm run build
```

Windows uses installed Chrome. Linux/CI and Docker use Playwright Chromium. Build prerenders seven routes using a local browser. Set SITE_URL to the approved HTTPS origin before the frontend build; canonical URLs and sitemap.xml are generated only with a real origin. A public domain is intentionally not fabricated. After building, `npm run preview` serves production assets locally. Review screenshots with `node scripts/review.mjs` against the Vite development server.

## Cost-conscious hosting

A small Linux VM with 2 GB RAM and persistent disk is a reasonable starting configuration to measure, not a capacity guarantee. Install Docker/Compose. Keep PostgreSQL and the backend private. Put Caddy on the host in front of the loopback web port. A domain and TLS are release configuration, not something this build purchased or provisioned.

```caddyfile
your-approved-domain.example {
  reverse_proxy 127.0.0.1:8088
}
```

Set SITE_URL in .env to the actual HTTPS origin, replace the example Caddy hostname, ensure DNS resolves, then run:

```sh
docker compose up --build -d --wait
curl --fail http://127.0.0.1:8088/actuator/health
```

This is the deployment command, not evidence that a public deployment occurred. Before release validate container startup, CSP, TLS, forwarding and contact acceptance through the actual proxy. Restrict database access and filesystem permissions on .env. Supply secrets via deployment secret management; never bake them into images. Disable API docs in production by default.

## Operations

Health: `/actuator/health` exposes no database details; all other Actuator endpoints are private. Containers have resource limits. Spring emits ECS JSON logs; contact bodies/emails are not logged. The GitHub request has no secret and is bounded by timeouts. Alert on unavailable health checks, quota/storage errors and old integration cache timestamps.

Back up PostgreSQL daily with `pg_dump` using deployment-managed credentials, encrypt the output, retain it outside the host, and rehearse `pg_restore` into an isolated database monthly. Apply the same 90-day privacy limit to backups. A volume alone is not a backup. Never restore over the live database without a reviewed recovery procedure.

Build an image tagged with each release commit before promotion. Preserve the prior images and database backup. Migrations are forward-only. Roll back application binaries only when compatible with the applied schema; do not delete volumes as a rollback strategy.

The database bootstrap role is `portfolio`; the runtime role is `portfolio_app`. A fresh volume provisions the limited role through `docker/postgres-init.sh`. DB_PASSWORD is the application credential; POSTGRES_PASSWORD is the separate administrator credential. Do not change a populated volume’s passwords only by editing environment variables: PostgreSQL initialization runs once. Rotate credentials deliberately with SQL and update the relevant service secrets together.


## Free-tier cloud deployment (GitHub Pages + Render + Neon)

- **Frontend (GitHub Pages)**: Push to `ParthDhote54/ParthDhote54.github.io` (`main` or `master`). `.github/workflows/deploy-pages.yml` builds and prerenders all 8 routes (`dist/404.html` included for direct-link SPA fallback), sets `SITE_URL=https://parthdhote54.github.io`, and reads optional repository variable `VITE_API_BASE_URL` (for example `https://parth-portfolio-api.onrender.com`). All pages, project case studies, coding achievements, and static resume PDF (`/resume/Parth-Dhote-Resume.pdf`) work even when the backend is sleeping.
- **Backend (Render free Docker web service)**: `render.yaml` deploys `backend/Dockerfile` with `PORT=10000`, `ALLOWED_ORIGIN=https://parthdhote54.github.io`, `API_DOCS_ENABLED=false`, and health check `/actuator/health`.
- **Database (Neon free PostgreSQL)**: Create a Neon project, create a least-privilege `portfolio_app` role (or use Neon's connection role with Flyway), and configure `DB_URL` (`jdbc:postgresql://<neon-host>/<db>?sslmode=require`), `DB_USER`, and `DB_PASSWORD` in Render environment variables.
- **Rollback**: Re-run a previous successful GitHub Actions Pages workflow or revert the commit (`git revert <sha>`) and push. On Render, roll back to the previous deploy from the Render dashboard.
