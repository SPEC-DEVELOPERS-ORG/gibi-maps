import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp, type AppDeps } from "../src/app.ts";
import { createInMemoryRepository } from "../src/data/campus-repository.ts";

const url = "/api/universities";
const origin = "https://dashboard.example";

const appWith = (deps: Partial<AppDeps> = {}) =>
  createApp({
    repository: createInMemoryRepository([], { allowSample: false }),
    corsOrigins: [origin],
    requestsPerMinute: 2,
    frontendApiKey: "secret",
    ...deps,
  });

/** Sends requests one after another and returns their status codes. */
async function statuses(app: ReturnType<typeof appWith>, count: number, headers: Record<string, string> = {}) {
  const result: number[] = [];
  for (let i = 0; i < count; i++) result.push((await request(app).get(url).set(headers)).status);
  return result;
}

describe("security headers", () => {
  it("sets helmet's headers and hides the framework", async () => {
    const { headers } = await request(appWith()).get(url);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["strict-transport-security"]).toBeDefined();
    expect(headers["x-powered-by"]).toBeUndefined();
  });
});

describe("rate limiting", () => {
  it("blocks an address that goes over the limit, with an error the dashboard can read", async () => {
    const app = appWith();
    expect(await statuses(app, 2)).toEqual([200, 200]);
    const res = await request(app).get(url).set("Origin", origin);
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("rate_limited");
    expect(res.headers["retry-after"]).toBeDefined();
    expect(res.headers["access-control-allow-origin"]).toBe(origin);
  });

  it("never blocks the frontend server or health checks", async () => {
    const app = appWith();
    expect(await statuses(app, 5, { "x-frontend-key": "secret" })).toEqual([200, 200, 200, 200, 200]);
    await statuses(app, 3);
    expect((await request(app).get("/healthz")).status).toBe(200);
  });

  it("limits callers with a wrong key, or any key when none is configured", async () => {
    expect(await statuses(appWith(), 3, { "x-frontend-key": "wrong" })).toEqual([200, 200, 429]);
    expect(await statuses(appWith({ frontendApiKey: undefined }), 3, { "x-frontend-key": "x" })).toEqual([200, 200, 429]);
  });

  it("counts clients behind a trusted proxy separately", async () => {
    const app = appWith({ trustProxyHops: 1 });
    expect(await statuses(app, 3, { "x-forwarded-for": "203.0.113.1" })).toEqual([200, 200, 429]);
    expect(await statuses(app, 1, { "x-forwarded-for": "203.0.113.2" })).toEqual([200]);
    // A client can add its own entry, but only the proxy's last one counts.
    expect(await statuses(app, 1, { "x-forwarded-for": "198.51.100.9, 203.0.113.1" })).toEqual([429]);
  });
});
