# Deployment validation

Native Java 21/Spring application started successfully on loopback port 18081 against the dedicated PostgreSQL 16 Compose database on loopback port 55432. Flyway migration and Hibernate validation completed. Health returned UP. A browser contact submission returned 201 and the successful persistence state. The React production build prerendered all seven routes.

The initial local ports 5432 and 8080 were occupied by unrelated applications. This portfolio now uses dedicated native ports and did not stop or modify the other applications. The generated local database password is in ignored `.env`; it is not published.

Both source-based Docker images built successfully and all three services passed Compose startup checks. Maven uses a persistent build cache; the frontend uses a smaller Node 24 slim builder. An interrupted Maven Central artifact download was retried successfully without changing dependency versions.

The production browser smoke check passed all seven direct routes on the original origin, public API retrieval, private Actuator blocking, theme interaction, persisted contact submission (201, no email delivery claim), and the JavaScript-disabled form privacy guard. A directory redirect initially exposed nginx's internal port; explicit index-file routing and relative redirects corrected it. See `deployment-check.json`.

The owner-approved December 3 FDE/Backend resume is mounted read-only. Both API retrieval and an actual browser download matched the original PDF SHA-256: `8eee458953c09b6e9fdcd5c0723f010a6cc1e16be149257218111e42fff13dc1`. The browser received `Parth-Dhote-Resume.pdf`.

The runtime account is `portfolio_app`, separate from the PostgreSQL bootstrap administrator. Fresh-volume initialization was checked in an isolated temporary container: superuser, database creation, role creation and replication privileges are all false. Existing local tables were reassigned in a data-preserving transaction. The temporary test container was removed. See `database-role-check.txt`.

Containers use restart policies and dependency restart propagation. Database readiness probes use TCP so a temporary initialization-only server cannot satisfy readiness. No public deployment or paid service was used.
