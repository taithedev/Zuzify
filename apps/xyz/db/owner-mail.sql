BEGIN;
CREATE TABLE IF NOT EXISTS zuzify_comms.owner_mail (
 id uuid PRIMARY KEY, owner_id text NOT NULL, recipient text NOT NULL,
 subject text NOT NULL, hour_bucket bigint NOT NULL, slot integer NOT NULL CHECK(slot BETWEEN 1 AND 20),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected','unknown')),
 provider_id text, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(owner_id,hour_bucket,slot)
);
CREATE INDEX IF NOT EXISTS owner_mail_recent ON zuzify_comms.owner_mail(owner_id,created_at DESC);
REVOKE ALL ON zuzify_comms.owner_mail FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE ON zuzify_comms.owner_mail TO zuzify_comms_runtime;
COMMIT;
