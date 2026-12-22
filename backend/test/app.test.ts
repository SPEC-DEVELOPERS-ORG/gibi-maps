import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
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

  it("never sends search aliases to the browser", async () => {
    const res = await request(app).get("/api/universities/example-university/campuses/main");
    for (const place of res.body.places) expect(place).not.toHaveProperty("aliases");
  });

  it.each([
    "/api/universities/example-university/campuses/unknown",
    "/api/universities/unknown/campuses/main",
    "/api/universities/Example-University/campuses/main",
    "/api/nope",
  ])("returns a JSON 404 for %s", async (path) => {
    const res = await request(app).get(path);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("not_found");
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
