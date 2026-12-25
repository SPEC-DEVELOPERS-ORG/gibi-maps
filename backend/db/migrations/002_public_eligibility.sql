-- The live pointer identifies a candidate. Public reads also require eligibility.
-- Keep this in the view so discovery, campus and place reads share one rule.
CREATE INDEX ON publication_events (revoked_release_id) WHERE action = 'revoke';

CREATE OR REPLACE VIEW live_campuses AS
SELECT
  u.slug AS university_slug,
  u.name AS university_name,
  c.slug AS campus_slug,
  r.data_class,
  r.snapshot
FROM universities u
JOIN campuses c ON c.university_id = u.id
JOIN campus_releases r ON r.campus_id = c.id AND r.id = c.live_release_id
WHERE NOT EXISTS (
  SELECT FROM publication_events e WHERE e.action = 'revoke' AND e.revoked_release_id = r.id
)
AND (
  r.data_class = 'SAMPLE' OR EXISTS (
    SELECT FROM steward_approvals a WHERE a.release_id = r.id AND a.artifact_digest = r.artifact_digest
  )
);
