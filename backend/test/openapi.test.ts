import { Ajv2020 } from "ajv/dist/2020.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { createInMemoryRepository } from "../src/data/campus-repository.ts";
import { sampleReleases } from "../src/data/sample-campuses.ts";
import { openapi } from "../src/openapi.ts";
import { publicRoutes } from "../src/routes/public.ts";

const repository = createInMemoryRepository(sampleReleases, { allowSample: true });
const app = createApp({ repository, corsOrigins: [], docs: true });

const ajv = new Ajv2020({ strict: false }).addSchema(openapi, "api");

function expectToMatch(schema: string, body: unknown) {
  const validate = ajv.compile({ $ref: `api#/components/schemas/${schema}` });
  expect(validate(body), ajv.errorsText(validate.errors)).toBe(true);
}

describe("API documentation", () => {
  it("covers every public route", () => {
    const served = publicRoutes(repository).stack.map(
      (layer) => `/api${layer.route?.path ?? ""}`.replace(/:(\w+)/g, "{$1}"),
    );
    const documented = Object.keys(openapi.paths).filter((path) => path.startsWith("/api"));
    expect(documented.sort()).toEqual(served.sort());
  });

  it.each([
    ["/healthz", 200, "Health"],
    ["/api/universities", 200, "UniversityList"],
    ...sampleReleases.map((r) => [`/api/universities/${r.universitySlug}/campuses/${r.campusSlug}`, 200, "Campus"] as const),
    ["/api/universities/example-university/campuses/main/places/library", 200, "PlaceDetail"],
    ["/api/universities/unknown/campuses/main", 404, "ApiError"],
    ["/api/universities/%E0%A4%A/campuses/main", 400, "ApiError"],
  ] as const)("describes the real response of %s", async (path, status, schema) => {
    const res = await request(app).get(path);
    expect(res.status).toBe(status);
    expectToMatch(schema, res.body);
  });

  it("is served as Swagger UI and as JSON", async () => {
    const ui = await request(app).get("/docs/");
    expect(ui.status).toBe(200);
    expect(ui.text).toContain("Gibi Maps API");
    expect((await request(app).get("/openapi.json")).body).toEqual(openapi);
  });

  it("is off unless enabled, as in production", async () => {
    const production = createApp({ repository, corsOrigins: [] });
    expect((await request(production).get("/docs/")).status).toBe(404);
    expect((await request(production).get("/openapi.json")).status).toBe(404);
  });
});
