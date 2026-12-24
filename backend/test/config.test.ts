import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.ts";

describe("loadConfig", () => {
  it("refuses to start without a valid APP_ENV", () => {
    expect(() => loadConfig({})).toThrow(/APP_ENV/);
    expect(() => loadConfig({ APP_ENV: "prod" })).toThrow(/APP_ENV/);
  });

  it.each(["staging", "production"])("requires CORS_ORIGINS in %s", (APP_ENV) => {
    expect(() => loadConfig({ APP_ENV })).toThrow(/CORS_ORIGINS/);
  });

  it.each(["0", "70000", "abc"])("rejects PORT=%s", (PORT) => {
    expect(() => loadConfig({ APP_ENV: "local", PORT })).toThrow(/PORT/);
  });

  const production = {
    APP_ENV: "production",
    PORT: "8080",
    CORS_ORIGINS: "https://a.example, https://b.example",
    FRONTEND_API_KEY: "k".repeat(32),
    DATABASE_URL: "postgres://web@db/gibi",
  };

  it("requires a database outside local development", () => {
    expect(() => loadConfig({ ...production, DATABASE_URL: "" })).toThrow(/DATABASE_URL/);
    expect(loadConfig({ APP_ENV: "local" }).databaseUrl).toBeUndefined();
  });

  it.each([undefined, "", "local-development-only"])("rejects FRONTEND_API_KEY=%s in production", (key) => {
    expect(() => loadConfig({ ...production, FRONTEND_API_KEY: key })).toThrow(/FRONTEND_API_KEY/);
  });

  it.each(["-1", "1.5", "true"])("rejects TRUST_PROXY_HOPS=%s", (hops) => {
    expect(() => loadConfig({ ...production, TRUST_PROXY_HOPS: hops })).toThrow(/TRUST_PROXY_HOPS/);
  });

  it("parses a valid configuration", () => {
    expect(loadConfig({ ...production, TRUST_PROXY_HOPS: "1" })).toEqual({
      appEnv: "production",
      port: 8080,
      corsOrigins: ["https://a.example", "https://b.example"],
      databaseUrl: "postgres://web@db/gibi",
      trustProxyHops: 1,
      frontendApiKey: "k".repeat(32),
    });
  });
});
