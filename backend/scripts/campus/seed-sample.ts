import type { Pool, PoolClient } from "pg";
import type { LiveRelease } from "../../src/data/campus-repository.ts";
import { createPool } from "../../src/data/postgres-repository.ts";
import { sampleReleases } from "../../src/data/sample-campuses.ts";
import { artifactDigest } from "../../src/publication/digest.ts";

const SCHEMA_VERSION = 1;

/**
 * Publishes the fictional sample campuses, all together or not at all. Running
 * it again changes only campuses whose sample data has changed since.
 */
export async function seedSample(
  pool: Pool,
  releases: readonly LiveRelease[] = sampleReleases,
  log: (message: string) => void = console.log,
) {
  const client = await pool.connect();
  const messages: string[] = [];
  try {
    await client.query("BEGIN");
    await assertSampleDatabase(client);

    for (const release of releases) {
      const result = await publishSample(client, release);
      messages.push(`${release.universitySlug}/${release.campusSlug}: ${result}`);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  for (const message of messages) log(message);
}

async function assertSampleDatabase(client: PoolClient) {
  const verified = await client.query("SELECT FROM campus_releases WHERE data_class = 'VERIFIED' LIMIT 1");
  if (verified.rowCount) throw new Error("Refusing to load sample data: this database has verified campus data");
}

async function publishSample(client: PoolClient, release: LiveRelease): Promise<"published" | "already up to date"> {
  const { universitySlug, universityName, campusSlug, dataClass, snapshot } = release;
  if (dataClass !== "SAMPLE") throw new Error(`${universitySlug}/${campusSlug} is not sample data`);

  const id = async (sql: string, values: unknown[]) =>
    (await client.query<{ id: string }>(sql, values)).rows[0]?.id;

  await client.query("INSERT INTO universities (slug, name) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
    universitySlug,
    universityName,
  ]);
  const universityId = await id("SELECT id FROM universities WHERE slug = $1", [universitySlug]);
  await client.query("INSERT INTO campuses (university_id, slug) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
    universityId,
    campusSlug,
  ]);
  // Locked, so nothing else can publish this campus until we are done.
  const { rows } = await client.query<{ id: string; live: string | null }>(
    "SELECT id, live_release_id AS live FROM campuses WHERE university_id = $1 AND slug = $2 FOR UPDATE",
    [universityId, campusSlug],
  );
  const campus = rows[0]!;
  // A publisher may have committed while we waited for the campus row.
  // READ COMMITTED gives this separate statement a fresh view after the lock.
  await assertSampleDatabase(client);

  const digest = artifactDigest({ universitySlug, campusSlug, schemaVersion: SCHEMA_VERSION, dataClass, snapshot });
  const existing = await id("SELECT id FROM campus_releases WHERE campus_id = $1 AND artifact_digest = $2", [
    campus.id,
    digest,
  ]);
  if (existing !== undefined) {
    const revoked = await client.query(
      "SELECT FROM publication_events WHERE action = 'revoke' AND revoked_release_id = $1 LIMIT 1",
      [existing],
    );
    if (revoked.rowCount) throw new Error(`Refusing to republish revoked sample: ${universitySlug}/${campusSlug}`);
    if (existing === campus.live) return "already up to date";
  }

  const releaseId =
    existing ??
    (await id(
      `INSERT INTO campus_releases (campus_id, schema_version, data_class, snapshot, artifact_digest)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [campus.id, SCHEMA_VERSION, dataClass, snapshot, digest],
    ));
  await client.query("UPDATE campuses SET live_release_id = $2 WHERE id = $1", [campus.id, releaseId]);
  await client.query(
    `INSERT INTO publication_events (campus_id, action, previous_release_id, new_release_id, operator, reason)
     VALUES ($1, $2, $3, $4, session_user, 'Load fictional sample data')`,
    [campus.id, existing && campus.live ? "rollback" : "publish", campus.live, releaseId],
  );
  return "published";
}

/** Sample data belongs in local and staging databases only (docs/04-geographic-data.md). */
export function assertSampleAllowed(appEnv: string | undefined) {
  if (appEnv !== "local" && appEnv !== "staging") {
    throw new Error(`Sample data can be loaded only with APP_ENV=local or staging, not ${appEnv ?? "unset"}`);
  }
}

if (import.meta.main) {
  assertSampleAllowed(process.env.APP_ENV);
  const url = process.env.OPERATOR_DATABASE_URL;
  if (!url) throw new Error("OPERATOR_DATABASE_URL is not set (see backend/.env.example)");
  const pool = createPool(url);
  try {
    await seedSample(pool);
  } finally {
    await pool.end();
  }
}
