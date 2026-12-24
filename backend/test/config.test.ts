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

  it("parses a valid configuration", () => {
    expect(
      loadConfig({ APP_ENV: "production", PORT: "8080", CORS_ORIGINS: "https://a.example, https://b.example" }),
    ).toEqual({ appEnv: "production", port: 8080, corsOrigins: ["https://a.example", "https://b.example"] });
  });
});
