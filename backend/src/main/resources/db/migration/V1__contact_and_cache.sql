CREATE TABLE contact_message (
 id UUID PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(254) NOT NULL,
 organization VARCHAR(150), subject VARCHAR(160) NOT NULL, message VARCHAR(5000) NOT NULL,
 created_at TIMESTAMPTZ NOT NULL, status VARCHAR(30) NOT NULL DEFAULT 'RECEIVED'
);
CREATE INDEX contact_created_idx ON contact_message(created_at);
CREATE TABLE github_cache (id VARCHAR(100) PRIMARY KEY, payload TEXT NOT NULL, fetched_at TIMESTAMPTZ NOT NULL);
CREATE TABLE contact_quota (client_hash VARCHAR(64) PRIMARY KEY, window_start TIMESTAMPTZ NOT NULL, attempts INTEGER NOT NULL);
