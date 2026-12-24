-- Campus identities, immutable releases, and publication history.
-- Rules come from docs/03-contracts.md, "Persistent data".

CREATE TABLE universities (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE campuses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  university_id bigint NOT NULL REFERENCES universities (id),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- NULL means unpublished or withdrawn.
  live_release_id bigint,
  UNIQUE (university_id, slug)
);

CREATE TABLE campus_releases (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  campus_id bigint NOT NULL REFERENCES campuses (id),
  schema_version integer NOT NULL CHECK (schema_version = 1),
  data_class text NOT NULL CHECK (data_class IN ('SAMPLE', 'VERIFIED')),
  -- Public fields only. Evidence stays in restricted storage. The publication
  -- validator (GM-09) checks the contents. This catches a malformed write.
  snapshot jsonb NOT NULL CHECK (
    COALESCE(btrim(snapshot ->> 'campusName') <> '', false)
    AND COALESCE(jsonb_typeof(snapshot -> 'places') = 'array', false)
    AND snapshot -> 'places' <> '[]'
  ),
  artifact_digest text NOT NULL CHECK (artifact_digest ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campus_id, artifact_digest),
  -- Targets for the composite foreign keys below.
  UNIQUE (campus_id, id),
  UNIQUE (id, artifact_digest)
);

-- A campus can only go live with one of its own releases.
ALTER TABLE campuses
  ADD FOREIGN KEY (id, live_release_id) REFERENCES campus_releases (campus_id, id);

CREATE TABLE steward_approvals (
  release_id bigint PRIMARY KEY,
  -- The foreign key proves the steward approved exactly this artifact.
  artifact_digest text NOT NULL,
  reviewer text NOT NULL CHECK (btrim(reviewer) <> ''),
  reviewer_authority text NOT NULL CHECK (btrim(reviewer_authority) <> ''),
  evidence_ref text NOT NULL CHECK (btrim(evidence_ref) <> ''),
  approved_at timestamptz NOT NULL,
  FOREIGN KEY (release_id, artifact_digest) REFERENCES campus_releases (id, artifact_digest)
);

CREATE TABLE publication_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  campus_id bigint NOT NULL REFERENCES campuses (id),
  action text NOT NULL CHECK (action IN ('publish', 'rollback', 'withdraw', 'revoke')),
  previous_release_id bigint,
  new_release_id bigint,
  revoked_release_id bigint,
  operator text NOT NULL CHECK (btrim(operator) <> ''),
  reason text NOT NULL CHECK (btrim(reason) <> ''),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (campus_id, previous_release_id) REFERENCES campus_releases (campus_id, id),
  FOREIGN KEY (campus_id, new_release_id) REFERENCES campus_releases (campus_id, id),
  FOREIGN KEY (campus_id, revoked_release_id) REFERENCES campus_releases (campus_id, id),
  CHECK ((action IN ('publish', 'rollback')) = (new_release_id IS NOT NULL)),
  CHECK ((action = 'revoke') = (revoked_release_id IS NOT NULL)),
  CHECK (action NOT IN ('rollback', 'withdraw') OR previous_release_id IS NOT NULL)
);

CREATE INDEX ON publication_events (campus_id, id);

-- Releases, approvals, and history are append-only for every role.
CREATE FUNCTION reject_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END
$$;

CREATE TRIGGER append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON campus_releases
  FOR EACH STATEMENT EXECUTE FUNCTION reject_change();
CREATE TRIGGER append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON steward_approvals
  FOR EACH STATEMENT EXECUTE FUNCTION reject_change();
CREATE TRIGGER append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON publication_events
  FOR EACH STATEMENT EXECUTE FUNCTION reject_change();

-- Everything the public API can read. Scope and live release are resolved in
-- one statement, so a response never mixes two releases.
CREATE VIEW live_campuses AS
SELECT
  u.slug AS university_slug,
  u.name AS university_name,
  c.slug AS campus_slug,
  r.data_class,
  r.snapshot
FROM universities u
JOIN campuses c ON c.university_id = u.id
JOIN campus_releases r ON r.campus_id = c.id AND r.id = c.live_release_id;

-- Roles belong to the whole server, so another database may have made them.
-- They cannot log in until an administrator allows it. See the README.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'gibi_web') THEN
    CREATE ROLE gibi_web NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'gibi_operator') THEN
    CREATE ROLE gibi_operator NOLOGIN;
  END IF;
END
$$;

-- The API role sees live data and nothing else: no drafts, approvals, or audit.
GRANT SELECT ON live_campuses TO gibi_web;

-- Operators add records and move the live pointer. They cannot delete anything
-- or change a public slug.
GRANT SELECT, INSERT ON universities, campuses, campus_releases, steward_approvals, publication_events
  TO gibi_operator;
GRANT SELECT ON live_campuses TO gibi_operator;
GRANT UPDATE (live_release_id) ON campuses TO gibi_operator;
