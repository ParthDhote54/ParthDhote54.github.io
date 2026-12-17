# ADR 002: Acceptance is distinct from delivery

Accepted. Persisting a contact message cannot establish that an email was delivered. The API returns RECEIVED and `emailDelivered: false`. The UI repeats that distinction and provides direct email. There is no silent mock delivery implementation. If notifications are added, use an outbox and record provider outcomes separately; retain acceptance during provider outages.

GitHub is not in the render path. An hourly scheduled fetch updates PostgreSQL only after a successful, valid response. Non-success status, network failure, and interruption preserve the last-good payload. A dated bundled open status is the explicit initial fallback. This sacrifices instantaneous status updates for predictable browsing and low API use.
