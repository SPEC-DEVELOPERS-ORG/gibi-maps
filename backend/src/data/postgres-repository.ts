import { Pool } from "pg";
import type { CampusSummary } from "@gibi-maps/shared";
import {
  toCampusResponse,
  type CampusRepository,
  type LiveRelease,
  type RepositoryOptions,
} from "./campus-repository.ts";

export function createPool(databaseUrl: string): Pool {
  const pool = new Pool({
    connectionString: databaseUrl,
    // Fail before the apps give up waiting, so they get a clear error.
    connectionTimeoutMillis: 3_000,
    statement_timeout: 4_000,
  });
  // Without a listener, losing an idle connection would crash the server. The
  // pool opens a new one when it is needed.
  pool.on("error", (error) => console.error("Lost a database connection:", error.message));
  return pool;
}

/** Reads the `live_campuses` view, the only thing the API's role can access. */
export function createPostgresRepository(
  pool: Pick<Pool, "query">,
  { allowSample }: RepositoryOptions,
): CampusRepository {
  return {
    async listPublishedUniversities() {
      const { rows } = await pool.query<{ slug: string; name: string; campuses: CampusSummary[] }>(
        `SELECT university_slug AS slug, university_name AS name,
                json_agg(json_build_object('slug', campus_slug, 'name', snapshot ->> 'campusName', 'dataClass', data_class)
                         ORDER BY snapshot ->> 'campusName', campus_slug) AS campuses
         FROM live_campuses
         WHERE $1 OR data_class = 'VERIFIED'
         GROUP BY university_slug, university_name
         ORDER BY university_name, university_slug`,
        [allowSample],
      );
      return rows;
    },

    async findPublishedCampus(universitySlug, campusSlug) {
      const { rows } = await pool.query<LiveRelease>(
        `SELECT university_slug AS "universitySlug", university_name AS "universityName",
                campus_slug AS "campusSlug", data_class AS "dataClass", snapshot
         FROM live_campuses
         WHERE university_slug = $1 AND campus_slug = $2 AND ($3 OR data_class = 'VERIFIED')`,
        [universitySlug, campusSlug, allowSample],
      );
      return rows[0] ? toCampusResponse(rows[0]) : null;
    },

    async checkReady() {
      await pool.query("SELECT FROM live_campuses LIMIT 1");
    },
  };
}
