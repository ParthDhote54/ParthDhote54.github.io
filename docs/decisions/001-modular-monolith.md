# ADR 001: One application and two kinds of data

Accepted. A personal portfolio needs one operational boundary, not microservices. Spring Boot owns public APIs, durable contact state and GitHub refresh. React owns presentation. nginx provides same-origin delivery and route fallback. PostgreSQL is the only stateful service.

Case studies are reviewed, versioned JSON plus evidence Markdown. This keeps content diffable and available when services fail. Contact messages and GitHub cache are durable PostgreSQL records. The cost is requiring a rebuild for content updates; an unauthenticated content administration surface would add risk without useful value.
