# Neon tooling changes · 17 December 2026

Requested source: https://neon.com/.well-known/agent-skills/neon/SKILL.md . Read its getting-started reference and the neon-postgres skill before installation/provisioning. Existing Java/JPA/Flyway architecture was preserved; none of Neon's optional application-backend primitives was enabled.

Before installation: no project `.agents` skills, no project `.codex` MCP configuration, no global Neon skill directory, and no Neon MCP entry in the user Codex configuration. The existing global node_repl MCP server was left untouched.

Added:

- `.agents/skills/neon/` — official overview skill and its references.
- `.agents/skills/neon-postgres/` — official PostgreSQL skill and its references.
- `skills-lock.json` — official source commit and content hashes. `neon skills status` reports both up to date.
- `.codex/config.toml` — only `[mcp_servers.Neon]`, HTTP transport, `https://mcp.neon.tech/mcp`. OAuth URL-only setup; no API key or token is embedded. The server will prompt for OAuth when first used by a compatible agent session; installation is verified, but MCP tool invocation is not claimed in this session.
- `.neon` — ignored local context pointing to the new portfolio project and its main branch. Linking used `--no-env-pull --no-config`; the existing local `.env` was preserved and no `neon.ts` or replacement application scaffold was generated.

Commands: `npx neonctl@9.19.3 skills -s neon -s neon-postgres --agent codex -y`, `npx neonctl@9.19.3 mcp --oauth --project --agent codex -y`, and `npx neonctl@9.19.3 link --project-id empty-unit-46673011 --branch main --no-env-pull --no-config -y`.

Account provisioning: authenticated through the official CLI OAuth callback. The verified organization was on Free and had no existing project. Created `engineering-portfolio` (`empty-unit-46673011`), PostgreSQL 16 in AWS us-west-2, 0.25 CU fixed size, with default scale-to-zero behavior. Created a database-scoped `portfolio_app` role using `--access read_write`; it does not join neon_superuser. A separate owner connection is reserved for Flyway. No existing database, schema or unrelated Render service was repurposed or deleted.

Connection strings were captured only under ignored `.local` for private service provisioning; they are not part of source, frontend artifacts, MCP settings or this report. No optional Auth, Functions, Object Storage, Gateway, Realtime, Redis or paid resource was enabled.

After explicit owner approval, transferred the pooled app and direct migration credentials privately to the existing Free Render portfolio service environment using its official API. Values were never printed or added to source. Flyway migration V1 completed, the API health returned UP, and a read-only JDBC query confirmed the synthetic contact receipt persisted in Neon. Enabled Render commit deployments on `deployment/cloudflare` with backend/content/manifest path filters; no unrelated service was changed.
