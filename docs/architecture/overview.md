# Architecture

```mermaid
flowchart LR
 V[Visitor] --> N[nginx: static prerendered React]
 N -->|same origin /api| S[Spring Boot modular monolith]
 S --> C[Versioned JSON content]
 S --> P[(PostgreSQL)]
 S -->|hourly bounded request| G[GitHub PR API]
```

React uses bundled content to render without network dependencies. Spring exposes the same content for API consumers; a single JSON source is packaged in both builds. No artificial database CRUD for static case studies. Route chunks defer the article, contact and supporting pages.

Spring packages separate content, contact, resume, security and GitHub integration. Constructor injection and record request contracts keep dependencies explicit. Only contact messages, quotas and integration cache need PostgreSQL durability. Flyway owns the schema; Hibernate validates it.

Contact follows a durable acceptance contract: validate → atomic PostgreSQL quota → reject honeypot → flush message inside a transaction → return 201 RECEIVED. Database errors return 503. No delivery promise or email provider is configured. Public APIs cannot read stored messages. A scheduled purge removes messages older than 90 days and quotas older than one day.

The request limit is 16 KiB, including streamed JSON bodies. nginx applies the same outer limit. The public unauthenticated endpoint has no browser credential authority, session, or cookie; CSRF is disabled on that basis. CORS has one explicit origin, and credentials are disabled. Text is rendered through React escaping, never HTML injection. JPA parameterizes persistence. Quotas use daily hashed connection addresses, with no user agent fingerprinting.

nginx replaces forwarded client IPs. Tomcat accepts forwarding only from its configured internal proxy trust boundary. Do not expose the backend publicly or add an untrusted proxy. If another reverse proxy is added, configure its trusted chain deliberately and repeat rate-limit testing. There is no public admin dashboard.

GitHub refresh is scheduled hourly, with connection/read timeouts. A failure leaves the durable last-good entry intact; 403/429 does not trigger a retry loop. Public pages use bundled verified state if the API is unavailable. Every status carries freshness. Resume metadata exposes no path; the PDF endpoint exists only when an operator configures an approved file.

Important boundary: the homepage's generic flow is a conceptual simulation. Individual case study flows are simplified explanations of their documented project architectures. No diagram claims to monitor a live system.
