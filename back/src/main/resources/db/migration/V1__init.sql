CREATE SCHEMA IF NOT EXISTS sobes;
CREATE TABLE vacancy (
 id text PRIMARY KEY,
 title text NOT NULL DEFAULT '', city text NOT NULL DEFAULT '', dir integer NOT NULL DEFAULT -1,
 exp text NOT NULL DEFAULT '', type text NOT NULL DEFAULT '', format text NOT NULL DEFAULT '',
 conditions text NOT NULL DEFAULT '', skills text NOT NULL DEFAULT '', body text NOT NULL DEFAULT '',
 salary text NOT NULL DEFAULT '', url text NOT NULL DEFAULT '', published_at timestamptz,
 source text NOT NULL DEFAULT 'remote' CHECK (source IN ('remote','manual')),
 closed boolean NOT NULL DEFAULT false, staff_id bigint,
 meta jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE sync_state (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 last_ok timestamptz, problem text NOT NULL DEFAULT ''
);
INSERT INTO sync_state(singleton) VALUES (true) ON CONFLICT DO NOTHING;
CREATE TABLE applications (
 id bigserial PRIMARY KEY, job text NOT NULL, title text NOT NULL, email text NOT NULL,
 consent_at timestamptz NOT NULL DEFAULT now(), sample text NOT NULL DEFAULT '',
 stage text NOT NULL DEFAULT 'new', full_name text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '',
 resume_ext text NOT NULL DEFAULT '', resume bytea, motivation text NOT NULL DEFAULT '',
 UNIQUE(job,email)
);
CREATE TABLE alerts (
 id bigserial PRIMARY KEY, email text NOT NULL, filters jsonb NOT NULL,
 token_hash text NOT NULL UNIQUE, consent_at timestamptz NOT NULL DEFAULT now(),
 active boolean NOT NULL DEFAULT false, UNIQUE(email,filters)
);
CREATE TABLE mail_queue (
 id bigserial PRIMARY KEY, alert bigint REFERENCES alerts(id) ON DELETE CASCADE,
 job text NOT NULL, body text NOT NULL, attempts int NOT NULL DEFAULT 0,
 next_try timestamptz DEFAULT now(), sent_at timestamptz, UNIQUE(alert,job)
);
CREATE TABLE metrics (event text PRIMARY KEY, total bigint NOT NULL DEFAULT 0);
CREATE TABLE staff_log (id bigserial PRIMARY KEY, at timestamptz DEFAULT now(), actor text NOT NULL, action text NOT NULL, item text NOT NULL);
