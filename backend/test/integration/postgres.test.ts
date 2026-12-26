import { randomUUID } from "node:crypto";
import { Client, Pool } from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { CampusSnapshot, DataClass } from "@gibi-maps/shared";
import { assertSampleAllowed, seedSample } from "../../scripts/campus/seed-sample.ts";
import { migrate } from "../../scripts/migrate.ts";
import { createApp } from "../../src/app.ts";
import { createInMemoryRepository, type LiveRelease } from "../../src/data/campus-repository.ts";
import { createPool, createPostgresRepository } from "../../src/data/postgres-repository.ts";
import { sampleReleases } from "../../src/data/sample-campuses.ts";

/*
 * Runs against a real PostgreSQL server in a database made for this run.
 * CI must never skip it silently, so a missing server is an error there.
 */
const serverUrl = process.env.TEST_DATABASE_URL;
if (!serverUrl && process.env.CI) throw new Error("TEST_DATABASE_URL is required in CI");

describe.skipIf(!serverUrl)("PostgreSQL", () => {
  const database = `gibi_test_${randomUUID().replaceAll("-", "")}`;
  let server: Client;
  let owner: Pool;
  /** Pools that act as the roles used in production, with only their rights. */
  let web: Pool;
  let operator: Pool;

  beforeAll(async () => {
    server = new Client({ connectionString: serverUrl });
    await server.connect();
    await server.query(`CREATE DATABASE ${database}`);
    const url = new URL(serverUrl!);
    url.pathname = `/${database}`;
    const as = (role: string) => {
      const roleUrl = new URL(url);
      roleUrl.searchParams.set("options", `-c role=${role}`);
      return createPool(roleUrl.href);
    };
    await migrate(url.href, () => {});
    // Running again must change nothing.
    await migrate(url.href, () => {});
    owner = createPool(url.href);
    web = as(`gibi_web_${database}`);
    operator = as(`gibi_operator_${database}`);
  }, 30_000);

  afterAll(async () => {
    await Promise.all([owner, web, operator].map((pool) => pool?.end()));
    await server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
    await server.query(`DROP ROLE IF EXISTS gibi_web_${database}, gibi_operator_${database}`);
    await server.end();
  });

  // The append-only triggers block TRUNCATE, so they are off for cleaning only.
  beforeEach(async () => {
    await owner.query(`
      BEGIN;
      SET LOCAL session_replication_role = replica;
      TRUNCATE universities, campuses, campus_releases, steward_approvals, publication_events;
      COMMIT`);
  });

  let digests = 0;
  const nextDigest = () => (++digests).toString(16).padStart(64, "0");

  async function id(sql: string, values: unknown[]) {
    const { rows } = await operator.query<{ id: string }>(`${sql} RETURNING id`, values);
    return rows[0]!.id;
  }
  const addUniversity = (slug: string, name = slug) =>
    id("INSERT INTO universities (slug, name) VALUES ($1, $2)", [slug, name]);
  const addCampus = (universityId: string, slug: string) =>
    id("INSERT INTO campuses (university_id, slug) VALUES ($1, $2)", [universityId, slug]);
  const addRelease = (campusId: string, snapshot: object, dataClass: DataClass = "SAMPLE", digest = nextDigest()) =>
    id(
      "INSERT INTO campus_releases (campus_id, schema_version, data_class, snapshot, artifact_digest) VALUES ($1, 1, $2, $3, $4)",
      [campusId, dataClass, snapshot, digest],
    );
  const goLive = (campusId: string, releaseId: string | null) =>
    operator.query("UPDATE campuses SET live_release_id = $2 WHERE id = $1", [campusId, releaseId]);
  const approveRelease = (releaseId: string, writer: Pick<Pool, "query"> = operator) =>
    writer.query(
      `INSERT INTO steward_approvals (release_id, artifact_digest, reviewer, reviewer_authority, evidence_ref, approved_at)
       SELECT id, artifact_digest, 'Steward', 'Registrar', 'E-1', now() FROM campus_releases WHERE id = $1`,
      [releaseId],
    );
  const revoke = (campusId: string, releaseId: string) =>
    operator.query(
      `INSERT INTO publication_events (campus_id, action, revoked_release_id, operator, reason)
       VALUES ($1, 'revoke', $2, session_user, 'Test revocation')`,
      [campusId, releaseId],
    );

  async function load(releases: readonly LiveRelease[]) {
    const universities = new Map<string, string>();
    for (const release of releases) {
      const universityId =
        universities.get(release.universitySlug) ?? (await addUniversity(release.universitySlug, release.universityName));
      universities.set(release.universitySlug, universityId);
      const campusId = await addCampus(universityId, release.campusSlug);
      await goLive(campusId, await addRelease(campusId, release.snapshot, release.dataClass));
    }
  }

  const snapshotNamed = (campusName: string): CampusSnapshot => ({ ...sampleReleases[0]!.snapshot, campusName });
  const repository = (allowSample = true) => createPostgresRepository(web, { allowSample });

  describe("published campuses", () => {
    it("returns exactly what the in-memory repository returns", async () => {
      await load(sampleReleases);
      const memory = createInMemoryRepository(sampleReleases, { allowSample: true });
      expect(await repository().listPublishedUniversities()).toEqual(await memory.listPublishedUniversities());
      for (const { universitySlug, campusSlug } of sampleReleases) {
        const campus = await repository().findPublishedCampus(universitySlug, campusSlug);
        expect(campus).not.toBeNull();
        expect(campus).toEqual(await memory.findPublishedCampus(universitySlug, campusSlug));
      }
    });

    it("keeps reused campus and place slugs in their own scope through the API", async () => {
      await load(sampleReleases);
      const app = createApp({ repository: repository(), corsOrigins: [] });
      const library = async (scope: string) =>
        (await request(app).get(`/api/universities/${scope}/places/library`)).body.place.name as string;
      expect(await library("example-university/campuses/main")).toBe("Central Library");
      expect(await library("example-university/campuses/north")).toBe("North Campus Library");
      expect(await library("sample-polytechnic/campuses/main")).toBe("Polytechnic Library");

      // Exists, but on another campus and in another university.
      const wrongScope = "/api/universities/sample-polytechnic/campuses/main/places/registrar";
      expect((await request(app).get(wrongScope)).status).toBe(404);
      expect((await request(app).get("/api/universities/sample-polytechnic/campuses/north")).status).toBe(404);
    });

    it("hides unpublished campuses and drafts, and shows each change at once", async () => {
      const campusId = await addCampus(await addUniversity("uni"), "main");
      const first = await addRelease(campusId, snapshotNamed("First"));
      expect(await repository().listPublishedUniversities()).toEqual([]);
      expect(await repository().findPublishedCampus("uni", "main")).toBeNull();

      await goLive(campusId, first);
      const second = await addRelease(campusId, snapshotNamed("Second"));
      expect((await repository().findPublishedCampus("uni", "main"))?.campus.name).toBe("First");

      await goLive(campusId, second);
      expect((await repository().findPublishedCampus("uni", "main"))?.campus.name).toBe("Second");

      await goLive(campusId, null);
      expect(await repository().findPublishedCampus("uni", "main")).toBeNull();
      expect(await repository().listPublishedUniversities()).toEqual([]);
    });

    it("never returns SAMPLE data in production", async () => {
      const universityId = await addUniversity("uni");
      const sample = await addCampus(universityId, "sample");
      const real = await addCampus(universityId, "real");
      await goLive(sample, await addRelease(sample, snapshotNamed("Sample")));
      const verified = await addRelease(real, snapshotNamed("Real"), "VERIFIED");
      await approveRelease(verified);
      await goLive(real, verified);

      const production = repository(false);
      expect(await production.findPublishedCampus("uni", "sample")).toBeNull();
      const [university] = await production.listPublishedUniversities();
      expect(university?.campuses.map((campus) => campus.name)).toEqual(["Real"]);
    });

    it("hides unapproved and revoked releases from discovery and direct public reads", async () => {
      const campusId = await addCampus(await addUniversity("uni"), "main");
      const releaseId = await addRelease(campusId, snapshotNamed("Real"), "VERIFIED");
      const app = createApp({ repository: repository(false), corsOrigins: [] });
      const campusPath = "/api/universities/uni/campuses/main";
      const expectHidden = async () => {
        await request(app).get("/api/universities").expect(200, { universities: [] });
        await request(app).get(campusPath).expect(404);
        await request(app).get(`${campusPath}/places/library`).expect(404);
      };

      await goLive(campusId, releaseId);
      await expectHidden();
      await approveRelease(releaseId);
      await request(app).get(campusPath).expect(200);
      await request(app).get(`${campusPath}/places/library`).expect(200);
      // Even a stale live pointer cannot expose a revoked release.
      await revoke(campusId, releaseId);
      await expectHidden();
    });

    it("treats slugs as values, not SQL", async () => {
      await load(sampleReleases);
      expect(await repository().findPublishedCampus("' OR true --", "main")).toBeNull();
    });
  });

  describe("sample data command", () => {
    const seed = (releases?: readonly LiveRelease[]) => seedSample(operator, releases, () => {});
    const events = async () =>
      (await owner.query<{ action: string }>("SELECT action FROM publication_events ORDER BY id")).rows.map((e) => e.action);
    const renamed = sampleReleases.map((release, i) =>
      i === 0 ? { ...release, snapshot: snapshotNamed("Renamed") } : release,
    );

    it("publishes every sample campus with operator rights only", async () => {
      await seed();
      const memory = createInMemoryRepository(sampleReleases, { allowSample: true });
      expect(await repository().listPublishedUniversities()).toEqual(await memory.listPublishedUniversities());
      expect(await events()).toEqual(["publish", "publish", "publish"]);
      expect(await repository(false).listPublishedUniversities()).toEqual([]);
    });

    it("changes nothing when run again, and only what changed otherwise", async () => {
      await seed();
      await seed();
      expect(await events()).toHaveLength(3);

      await seed(renamed);
      expect((await events()).slice(3)).toEqual(["publish"]);
      expect((await repository().findPublishedCampus("example-university", "main"))?.campus.name).toBe("Renamed");

      await seed();
      expect((await events()).slice(4)).toEqual(["rollback"]);
      expect((await repository().findPublishedCampus("example-university", "main"))?.campus.name).toBe("Main Campus");
    });

    it("works again after a campus was withdrawn", async () => {
      await seed();
      await owner.query("UPDATE campuses SET live_release_id = NULL");
      await seed();
      expect(await repository().findPublishedCampus("example-university", "main")).not.toBeNull();
    });

    it("rejects revoked artifacts even after withdrawal and rolls back the entire batch", async () => {
      await seed();
      const { rows } = await owner.query<{ id: string; live_release_id: string }>(
        "SELECT id, live_release_id FROM campuses WHERE slug = 'north'",
      );
      const north = rows[0]!;
      await goLive(north.id, null);
      await revoke(north.id, north.live_release_id);
      const before = await events();
      await expect(seed(renamed)).rejects.toThrow("revoked");
      expect(await events()).toEqual(before);
      expect(await repository().findPublishedCampus("example-university", "north")).toBeNull();
      expect((await repository().findPublishedCampus("example-university", "main"))?.campus.name).toBe("Main Campus");
    });

    it("rechecks verified data after a competing publisher commits", async () => {
      const campusId = await addCampus(await addUniversity("example-university"), "main");
      const writer = await operator.connect();
      try {
        await writer.query("BEGIN");
        const { rows } = await writer.query<{ pid: number }>(
          "SELECT pg_backend_pid() AS pid FROM campuses WHERE id = $1 FOR UPDATE",
          [campusId],
        );
        // Wait for a real conflict between the two sessions before publishing.
        const pending = expect(seed()).rejects.toThrow("verified campus data");
        await vi.waitFor(async () => {
          const blocked = await owner.query(
            "SELECT FROM pg_stat_activity WHERE datname = current_database() AND $1 = ANY(pg_blocking_pids(pid))",
            [rows[0]!.pid],
          );
          expect(blocked.rowCount).toBe(1);
        }, { timeout: 2_000 });
        const verified = await writer.query<{ id: string }>(
          `INSERT INTO campus_releases (campus_id, schema_version, data_class, snapshot, artifact_digest)
           VALUES ($1, 1, 'VERIFIED', $2, $3) RETURNING id`,
          [campusId, snapshotNamed("Real"), nextDigest()],
        );
        const releaseId = verified.rows[0]!.id;
        await approveRelease(releaseId, writer);
        await writer.query("UPDATE campuses SET live_release_id = $2 WHERE id = $1", [campusId, releaseId]);
        await writer.query("COMMIT");
        await pending;
        expect((await repository(false).findPublishedCampus("example-university", "main"))?.campus.name).toBe("Real");
        expect((await owner.query("SELECT live_release_id FROM campuses")).rows).toEqual([{ live_release_id: releaseId }]);
        expect(await events()).toEqual([]);
      } finally {
        await writer.query("ROLLBACK");
        writer.release();
      }
    });

    it("survives two people running it at once", async () => {
      await Promise.all([seed(), seed()]);
      expect(await events()).toHaveLength(3);
    });

    it("loads nothing if any campus fails", async () => {
      const broken = { ...sampleReleases[2]!, snapshot: { ...sampleReleases[2]!.snapshot, places: [] } };
      await expect(seed([...sampleReleases.slice(0, 2), broken])).rejects.toThrow();
      expect((await owner.query("SELECT FROM universities")).rowCount).toBe(0);
    });

    it("refuses a database that has verified data, and data that is not SAMPLE", async () => {
      await expect(seed([{ ...sampleReleases[0]!, dataClass: "VERIFIED" }])).rejects.toThrow("not sample data");
      const campusId = await addCampus(await addUniversity("real"), "main");
      await addRelease(campusId, snapshotNamed("Real"), "VERIFIED");
      await expect(seed()).rejects.toThrow("verified campus data");
      expect(await events()).toEqual([]);
    });

    it.each(["local", "staging"])("allows APP_ENV=%s for dedicated sample databases", (appEnv) => {
      expect(() => assertSampleAllowed(appEnv)).not.toThrow();
    });

    it.each(["production", undefined, ""])("refuses APP_ENV=%s", (appEnv) => {
      expect(() => assertSampleAllowed(appEnv)).toThrow("APP_ENV");
    });
  });

  describe("rules enforced by the database", () => {
    const code = (value: string) => expect.objectContaining({ code: value }) as Error;
    const uniqueViolation = code("23505");
    const foreignKeyViolation = code("23503");
    const checkViolation = code("23514");
    const appendOnly = code("23001");
    const permissionDenied = code("42501");

    it("allows a campus slug once per university", async () => {
      const [a, b] = [await addUniversity("a"), await addUniversity("b")];
      await addCampus(a, "main");
      await addCampus(b, "main");
      await expect(addCampus(a, "main")).rejects.toEqual(uniqueViolation);
      await expect(addUniversity("a")).rejects.toEqual(uniqueViolation);
    });

    it.each(["Main", "main-", "north--campus", "a b", "", "main\n"])("rejects the slug %j", async (slug) => {
      await expect(addUniversity(slug, "Name")).rejects.toEqual(checkViolation);
    });

    it("refuses to publish another campus's release", async () => {
      const universityId = await addUniversity("uni");
      const [a, b] = [await addCampus(universityId, "a"), await addCampus(universityId, "b")];
      await expect(goLive(a, await addRelease(b, snapshotNamed("B")))).rejects.toEqual(foreignKeyViolation);
    });

    it("rejects malformed releases and repeated artifacts", async () => {
      const campusId = await addCampus(await addUniversity("uni"), "main");
      for (const bad of [{}, [], { campusName: "X" }, { campusName: "X", places: [] }, { places: [{}] }]) {
        await expect(addRelease(campusId, JSON.stringify(bad) as unknown as object)).rejects.toEqual(checkViolation);
      }
      const digest = nextDigest();
      await addRelease(campusId, snapshotNamed("X"), "SAMPLE", digest);
      await expect(addRelease(campusId, snapshotNamed("X"), "SAMPLE", digest)).rejects.toEqual(uniqueViolation);
    });

    it("accepts an approval only for the exact artifact", async () => {
      const campusId = await addCampus(await addUniversity("uni"), "main");
      const digest = nextDigest();
      const releaseId = await addRelease(campusId, snapshotNamed("X"), "VERIFIED", digest);
      const approve = (approved: string) =>
        operator.query(
          "INSERT INTO steward_approvals (release_id, artifact_digest, reviewer, reviewer_authority, evidence_ref, approved_at) VALUES ($1, $2, 'S', 'Registrar', 'E-1', now())",
          [releaseId, approved],
        );
      await expect(approve(nextDigest())).rejects.toEqual(foreignKeyViolation);
      await approve(digest);
    });

    it("records only complete, same-campus events", async () => {
      const universityId = await addUniversity("uni");
      const [a, b] = [await addCampus(universityId, "a"), await addCampus(universityId, "b")];
      const [releaseA, releaseB] = [await addRelease(a, snapshotNamed("A")), await addRelease(b, snapshotNamed("B"))];
      const record = (action: string, previous: string | null, next: string | null, revoked: string | null = null) =>
        operator.query(
          "INSERT INTO publication_events (campus_id, action, previous_release_id, new_release_id, revoked_release_id, operator, reason) VALUES ($1, $2, $3, $4, $5, 'O', 'R')",
          [a, action, previous, next, revoked],
        );
      await record("publish", null, releaseA);
      await record("withdraw", releaseA, null);
      await record("revoke", null, null, releaseA);
      await expect(record("publish", null, releaseB)).rejects.toEqual(foreignKeyViolation);
      await expect(record("publish", null, null)).rejects.toEqual(checkViolation);
      await expect(record("withdraw", null, null)).rejects.toEqual(checkViolation);
      await expect(record("revoke", releaseA, null)).rejects.toEqual(checkViolation);
    });

    it("keeps releases and history unchangeable, even for the owner", async () => {
      for (const table of ["campus_releases", "steward_approvals", "publication_events"]) {
        await expect(owner.query(`DELETE FROM ${table}`)).rejects.toEqual(appendOnly);
        await expect(owner.query(`TRUNCATE ${table} CASCADE`)).rejects.toEqual(appendOnly);
      }
      await expect(owner.query("UPDATE campus_releases SET data_class = 'VERIFIED'")).rejects.toEqual(appendOnly);
    });

    it("isolates a sample login from a second database on the same cluster", async () => {
      const other = `gibi_other_${randomUUID().replaceAll("-", "")}`;
      const seedLogin = `seed_${database}`;
      const password = randomUUID();
      const url = new URL(serverUrl!);
      url.pathname = `/${other}`;
      await server.query(`CREATE DATABASE ${other}`);
      try {
        await migrate(url.href, () => {});
        await server.query(`CREATE ROLE ${seedLogin} LOGIN PASSWORD '${password}' IN ROLE gibi_operator_${database}`);
        const seedUrl = new URL(url);
        seedUrl.username = seedLogin;
        seedUrl.password = password;
        const otherLogin = new Client({ connectionString: seedUrl.href });
        try {
          await expect(otherLogin.connect()).rejects.toEqual(permissionDenied);
        } finally {
          await otherLogin.end();
        }

        // Test table rights independently, even if CONNECT is granted later.
        const otherOwner = new Client({ connectionString: url.href });
        await otherOwner.connect();
        try {
          await otherOwner.query(`SET ROLE ${seedLogin}`);
          await expect(otherOwner.query("SELECT FROM publication_events")).rejects.toEqual(permissionDenied);
          await expect(otherOwner.query("UPDATE campuses SET live_release_id = NULL")).rejects.toEqual(permissionDenied);
          await expect(otherOwner.query("INSERT INTO steward_approvals DEFAULT VALUES")).rejects.toEqual(permissionDenied);
          await expect(otherOwner.query("INSERT INTO publication_events DEFAULT VALUES")).rejects.toEqual(permissionDenied);
        } finally {
          await otherOwner.end();
        }
      } finally {
        await server.query(`DROP DATABASE IF EXISTS ${other} WITH (FORCE)`);
        await server.query(`DROP ROLE IF EXISTS ${seedLogin}, gibi_web_${other}, gibi_operator_${other}`);
      }
    }, 30_000);

    it("gives the API role live data only", async () => {
      for (const table of ["universities", "campuses", "campus_releases", "steward_approvals", "publication_events"]) {
        await expect(web.query(`SELECT FROM ${table}`)).rejects.toEqual(permissionDenied);
      }
      await expect(web.query("CREATE TABLE t ()")).rejects.toEqual(permissionDenied);
    });

    it("does not let operators delete records or change slugs", async () => {
      await expect(operator.query("DELETE FROM campuses")).rejects.toEqual(permissionDenied);
      await expect(operator.query("UPDATE campuses SET slug = 'x'")).rejects.toEqual(permissionDenied);
    });
  });
});
