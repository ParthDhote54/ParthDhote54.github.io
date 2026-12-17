# Parth Dhote · Engineering portfolio

A React and Java portfolio centered on inspectable engineering work: financial reconciliation, recommendation evaluation, and payment event reliability. All project metrics are scoped to their source evidence and synthetic/sandbox fixtures. No employment, adoption or production claims are invented.

![Desktop homepage](docs/reports/preview.png)

React 19, strict TypeScript, Vite, React Router, Framer Motion, TanStack Query, React Hook Form, Zod and Lucide. Java 21, Spring Boot 3.5, Web, Security, Data JPA, Validation, PostgreSQL, Flyway, OpenAPI, JUnit, Mockito and Testcontainers. Docker/Compose and GitHub Actions are included.

## Start locally

```powershell
Copy-Item .env.example .env
# Edit .env and set strong, distinct DB_PASSWORD and POSTGRES_PASSWORD values.
docker compose up --build -d --wait
```

Visit http://localhost:8088. For native development and deployment commands see [the run/deployment guide](docs/deployment/guide.md). A configured local `.env` may already exist from verification; keep it private and do not replace it while using its database volume.

## API

| Method | Path | Behavior |
|---|---|---|
| GET | `/api/v1/profile` | Candidate profile |
| GET | `/api/v1/projects` | Three evidence-based projects |
| GET | `/api/v1/projects/{slug}` | Structured case study |
| GET | `/api/v1/skills` | Capabilities linked to work |
| GET | `/api/v1/open-source` | Last-good GitHub contribution state with freshness |
| GET | `/api/v1/resume` | Availability and download metadata |
| GET | `/api/v1/resume/download` | Approved PDF only when configured |
| POST | `/api/v1/contact` | Validated, rate-limited durable acceptance, not email delivery |
| GET | `/actuator/health` | Restricted-detail health |

Enable API_DOCS_ENABLED locally for `/swagger-ui/index.html` and `/v3/api-docs`. Contact fields: name (1–100), email (≤254), organization (optional ≤150), subject (1–160), message (20–5000), website (honeypot, empty). Body limit 16 KiB; 5 requests/hour/client; Problem Details for invalid requests. There is no public contact-message retrieval API.

## Content and verification

Edit `content/portfolio.json`, update evidence Markdown in `content/evidence`, and copy public-safe evidence to `frontend/public/evidence`. Components do not need changes. Assets go under `frontend/public/media`; use actual inspected project captures. Rebuild both applications after content changes.

Run `mvn -f backend/pom.xml verify --batch-mode`. From frontend run `npm ci`, `npm run lint`, `npm test`, `npm run test:e2e`, and `npm run build`. Docker is required for Testcontainers. On Linux install browsers with `npx playwright install --with-deps chromium`. Windows uses installed Chrome.

Read [architecture](docs/architecture/overview.md), [decisions](docs/decisions/001-modular-monolith.md), [contact/cache behavior](docs/decisions/002-contact-and-github.md), [evidence inventory and missing items](docs/content-inventory.md), and [quality report](docs/reports/quality.md). Actual measurement artifacts live in `docs/reports`.

The portfolio is live at [parthdhote.pages.dev](https://parthdhote.pages.dev), with the Java API on [Render](https://parth-portfolio-api-t93g.onrender.com/actuator/health) and PostgreSQL on Neon Free. The original GitHub Pages site remains available. See [Cloudflare deployment](docs/deployment/cloudflare.md) and the [verified deployment report](docs/reports/cloudflare-deployment.md) for routing, CORS, free-tier limits and the remaining CI-token requirement. The approved December 3 FDE/Backend resume is integrated. Contact submissions are persisted; email notifications are not configured.
