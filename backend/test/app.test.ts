import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.ts";
import { loadConfig } from "../src/config.ts";
import { createInMemoryRepository } from "../src/data/campus-repository.ts";
import { sampleReleases } from "../src/data/sample-campuses.ts";

function appWith({ allowSample }: { allowSample: boolean }) {
  return createApp({
    repository: createInMemoryRepository(sampleReleases, { allowSample }),
    corsOrigins: ["http://localhost:5173"],
  });
}

describe("public API", () => {
  const app = appWith({ allowSample: true });

  it("reports health without internal details", async () => {
    const res = await request(app).get("/healthz");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("lists universities with their published campuses", async () => {
    const res = await request(app).get("/api/universities");
    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.body.universities.map((u: { slug: string }) => u.slug)).toEqual([
      "example-university",
      "sample-polytechnic",
    ]);
  });

  it("keeps a reused campus slug scoped to its university", async () => {
    const a = await request(app).get("/api/universities/example-university/campuses/main");
    const b = await request(app).get("/api/universities/sample-polytechnic/campuses/main");
    expect(a.body.campus.name).toBe("Main Campus");
    expect(b.body.campus.name).toBe("Riverside Campus");
    expect(b.body.places.map((p: { name: string }) => p.name)).not.toContain("Central Library");
  });

  it("returns a place with its category, scoped to one campus", async () => {
    const main = await request(app).get("/api/universities/example-university/campuses/main/places/library");
    const north = await request(app).get("/api/universities/example-university/campuses/north/places/library");
    expect(main.body.place.name).toBe("Central Library");
    expect(main.body.category.label).toBe("Library");
    expect(north.body.place.name).toBe("North Campus Library");
  });

  it("never sends search aliases to the browser", async () => {
    const res = await request(app).get("/api/universities/example-university/campuses/main");
    for (const place of res.body.places) expect(place).not.toHaveProperty("aliases");
  });

  it.each([
    "/api/universities/example-university/campuses/unknown",
    "/api/universities/unknown/campuses/main",
    "/api/universities/Example-University/campuses/main",
    "/api/nope",
    "/api/universities/example-university/campuses/main/places/workshop-hall",
    "/api/universities/unknown/campuses/main/places/library",
  ])("returns a JSON 404 for %s", async (path) => {
    const res = await request(app).get(path);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("not_found");
  });

  it("answers HEAD, which the frontend uses to check a page before rendering", async () => {
    const found = await request(app).head("/api/universities/example-university/campuses/main");
    const missing = await request(app).head("/api/universities/example-university/campuses/unknown");
    expect([found.status, missing.status]).toEqual([200, 404]);
  });

  it("returns 400, not 500, for malformed URL encoding", async () => {
    const res = await request(app).get("/api/universities/%E0%A4%A/campuses/main");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("bad_request");
  });

  it("keeps private fields out of campus and place responses, including nested fields", async () => {
    const [release] = sampleReleases;
    const [place] = release!.snapshot.places;
    const category = release!.snapshot.categories.find(({ key }) => key === place!.categoryKey)!;
    const leaky = {
      ...place!,
      evidenceRef: "restricted",
      geometry: { ...place!.geometry, operator: "restricted" },
    };
    const snapshot = {
      ...release!.snapshot,
      categories: [{ ...category, evidenceRef: "restricted" }],
      places: [leaky],
    };
    const leakyApp = createApp({
      repository: createInMemoryRepository([{ ...release!, snapshot }], { allowSample: true }),
      corsOrigins: [],
    });
    const path = "/api/universities/example-university/campuses/main";
    const res = await request(leakyApp).get(path).expect(200);
    const detail = await request(leakyApp).get(`${path}/places/${place!.slug}`).expect(200);
    expect(res.text).not.toContain("restricted");
    expect(detail.text).not.toContain("restricted");
    expect(detail.body.category).toEqual(category);
    expect(detail.body.place.geometry).toEqual(place!.geometry);
    expect(Object.keys(res.body.places[0]).sort()).toEqual(
      ["categoryKey", "description", "geometry", "name", "slug"],
    );
  });

  it("hides internal details when the repository fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = createApp({
      repository: {
        listPublishedUniversities: () => Promise.reject(new Error("password=hunter2")),
        findPublishedCampus: () => Promise.resolve(null),
        checkReady: () => Promise.reject(new Error("password=hunter2")),
      },
      corsOrigins: [],
    });
    const res = await request(broken).get("/api/universities");
    expect(res.status).toBe(500);
    expect(res.text).not.toContain("hunter2");
    const health = await request(broken).get("/healthz");
    expect(health.status).toBe(503);
    expect(health.body).toEqual({ status: "unavailable" });
    expect(log).toHaveBeenCalledTimes(2);
    log.mockRestore();
  });

  it("allows both local dashboard origins from the example environment", async () => {
    const example = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
    const { corsOrigins } = loadConfig(parseEnv(example));
    const api = createApp({
      repository: createInMemoryRepository(sampleReleases, { allowSample: true }),
      corsOrigins,
    });
    for (const origin of ["http://localhost:5174", "http://localhost:4174"]) {
      await request(api).get("/api/universities").set("Origin", origin).expect("Access-Control-Allow-Origin", origin);
    }
  });

  it("allows only configured browser origins", async () => {
    const ok = await request(app).get("/api/universities").set("Origin", "http://localhost:5173");
    const other = await request(app).get("/api/universities").set("Origin", "https://evil.example");
    expect(ok.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(other.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

describe("production mode", () => {
  it("serves no SAMPLE data", async () => {
    const app = appWith({ allowSample: false });
    const list = await request(app).get("/api/universities");
    expect(list.body.universities).toEqual([]);
    const campus = await request(app).get("/api/universities/example-university/campuses/main");
    expect(campus.status).toBe(404);
  });
});
