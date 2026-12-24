import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiNotFoundError, createApiClient } from "../src/api-client.ts";

afterEach(() => vi.unstubAllGlobals());

function stubFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("createApiClient", () => {
  it("requires a base URL", () => {
    expect(() => createApiClient(undefined)).toThrow(/VITE_API_URL/);
  });

  it("joins the base URL and escapes path segments", async () => {
    const fetchMock = stubFetch(Response.json({}));
    await createApiClient("https://api.example/").getCampus("a/b", "main");
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.example/api/universities/a%2Fb/campuses/main");
  });

  it("separates not-found from other failures", async () => {
    stubFetch(new Response(null, { status: 404 }));
    await expect(createApiClient("https://api.example").listUniversities()).rejects.toBeInstanceOf(ApiNotFoundError);
    stubFetch(new Response(null, { status: 503 }));
    await expect(createApiClient("https://api.example").listUniversities()).rejects.toThrow("503");
  });

  it("gives up when the server never answers", async () => {
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => reject(init.signal?.reason as Error));
      }),
    );
    const client = createApiClient("https://api.example", { timeoutMs: 20 });
    await expect(client.listUniversities()).rejects.toMatchObject({ name: "TimeoutError" });
  });
});
