-- Role membership is cluster-wide. Grant each database's rights to fresh
-- groups so a sample loader in another database cannot publish here.
REVOKE ALL ON live_campuses FROM gibi_web, gibi_operator;
REVOKE ALL ON universities, campuses, campus_releases, steward_approvals, publication_events
  FROM gibi_operator;

DO $$
DECLARE
  db text := current_database();
  web_role text := 'gibi_web_' || db;
  operator_role text := 'gibi_operator_' || db;
BEGIN
  -- PostgreSQL truncates long identifiers. Fail before two names can collide.
  IF octet_length(operator_role) > current_setting('max_identifier_length')::integer THEN
    RAISE EXCEPTION 'Database name is too long for Gibi Maps roles: %', db;
  END IF;

  -- Never adopt a pre-existing role and its unknown membership.
  EXECUTE format('CREATE ROLE %I NOLOGIN', web_role);
  EXECUTE format('CREATE ROLE %I NOLOGIN', operator_role);
  EXECUTE format('REVOKE CONNECT ON DATABASE %I FROM PUBLIC', db);
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO %I, %I', db, web_role, operator_role);
  EXECUTE format('GRANT SELECT ON live_campuses TO %I, %I', web_role, operator_role);
  EXECUTE format(
    'GRANT SELECT, INSERT ON universities, campuses, campus_releases, steward_approvals, publication_events TO %I',
    operator_role
  );
  EXECUTE format('GRANT UPDATE (live_release_id) ON campuses TO %I', operator_role);
END
$$;
