# Security review

Implemented and tested: validation, a 16 KiB streamed body limit, parameterized JPA writes, a durable PostgreSQL quota, honeypot rejection, explicit CORS origin, no browser credentials/session, public message read prevention, private Actuator boundaries, safe database errors, React text escaping, and disabled production Swagger. Containers run without root; database and native servers bind only to loopback. nginx adds CSP, nosniff, frame denial, referrer and feature restrictions. Contact retention is 90 days.

Spring does not log contact bodies, submitted email addresses, client IPs, tokens or database credentials. HTTP access logs contain only method, path (without query strings), status and duration; they omit client IPs, user agents, referrers and bodies. Infrastructure error logs still require deployment-level access and retention controls. Quotas use daily hashes of connection addresses and expire. This is modest spam mitigation, not bot-proof identity. A shared proxy or NAT can share a limit. No forwarded header should be trusted unless it came through the private deployment proxy.

The first npm production audit found a high-severity React Router advisory. React Router was updated from 7.13.0 to 7.18.7; the post-update audit is saved separately. No server-side React Router loader or turbo-stream API is used, but retaining an affected dependency was unnecessary. Backend dependency-review runs in CI on PRs; no backend vulnerability scan result is claimed locally.

CSRF is disabled because there is no authenticated browser authority and no cookie. Any future login/admin functionality must revisit that decision. SQL injection is prevented through parameterized persistence, not string filtering. Submitted text is stored as text and must never be rendered as raw HTML by future tooling.

Production TLS, trusted proxy validation, backup encryption, deployment secret storage, external monitoring and public penetration testing are environment release checks. This repository prepares configuration; it does not establish a completed production security audit.

Prerendered contact controls are disabled until React binds validation and submission handlers. The form has a native POST method, preventing contact details from entering a GET query string, and provides a direct-email alternative when JavaScript is disabled. The deployment smoke check covers this fallback as well as normal browser submission.

The runtime database account is `portfolio_app`, with no superuser, database-creation, role-creation or replication authority. A separate bootstrap administrator is used only by PostgreSQL initialization and operators; its credential is not passed to Spring. The existing local tables were reassigned atomically without deleting data.
