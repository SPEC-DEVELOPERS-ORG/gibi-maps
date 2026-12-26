import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { CampusResponse, UniversityListResponse } from "@gibi-maps/shared";

/*
 * Runs the production build against a stub backend and reads the raw HTML.
 * No browser and no JavaScript, so passing here is what FR-02 asks for.
 */

const list: UniversityListResponse = {
  universities: [
    {
      slug: "example-university",
      name: "Example University",
      campuses: [{ slug: "main", name: "Main Campus", dataClass: "SAMPLE" }],
    },
  ],
};

const campus: CampusResponse = {
  university: { slug: "example-university", name: "Example University" },
  campus: { slug: "main", name: "Main Campus", dataClass: "SAMPLE" },
  viewport: [0, 0, 1, 1],
  categories: [{ key: "library", label: "Library" }],
  places: [
    {
      slug: "central",
      name: "Central <Reading> Room",
      categoryKey: "library",
      geometry: { type: "Point", coordinates: [0.5, 0.5] },
    },
  ],
};

const campusUrl = "/universities/example-university/campuses/main";
const nextBin = fileURLToPath(import.meta.resolve("next/dist/bin/next"));

let responses: Record<string, unknown> = {};
let backendDown = false;
let keysSeen: (string | string[] | undefined)[] = [];
/** Runs once, after the backend has answered the check made by proxy.ts. */
let afterCheck: (() => void) | undefined;
let backend: Server;
let frontend: ChildProcess;
let origin: string;

function startFrontend(port: number, apiUrl: string) {
  return spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, NODE_ENV: "production", API_URL: apiUrl, FRONTEND_API_KEY: "test-key" },
    stdio: "pipe",
  });
}

async function listen(server: Server) {
  server.listen(0);
  await once(server, "listening");
  return (server.address() as AddressInfo).port;
}

async function freePort() {
  const server = createServer();
  const port = await listen(server);
  server.close();
  await once(server, "close");
  return port;
}

async function visit(path: string) {
  const res = await fetch(origin + path);
  const html = await res.text();
  // Scripts are dropped: only what a visitor without JavaScript can see counts.
  return { status: res.status, headers: res.headers, visible: html.replace(/<script[\s\S]*?<\/script>/g, "") };
}

beforeAll(async () => {
  backend = createServer((req, res) => {
    keysSeen.push(req.headers["x-frontend-key"]);
    const body = responses[req.url ?? ""];
    res.writeHead(backendDown ? 500 : body ? 200 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify(body ?? {}));
    if (req.method === "HEAD") {
      afterCheck?.();
      afterCheck = undefined;
    }
  });
  const backendPort = await listen(backend);
  const port = await freePort();
  origin = `http://localhost:${port}`;
  frontend = startFrontend(port, `http://localhost:${backendPort}`);
  await vi.waitFor(() => fetch(origin), { timeout: 15_000, interval: 100 });
}, 20_000);

afterAll(() => {
  frontend.kill();
  backend.close();
});

beforeEach(() => {
  backendDown = false;
  afterCheck = undefined;
  keysSeen = [];
  responses = { "/api/universities": list, [`/api${campusUrl}`]: campus };
});

describe("pages without JavaScript", () => {
  it("lists campuses as real links and labels sample data", async () => {
    const { status, visible } = await visit("/");
    expect(status).toBe(200);
    expect(visible).toContain(`href="${campusUrl}"`);
    expect(visible).toContain("Sample data.");
  });

  it("explains an empty directory, without a sample label", async () => {
    responses["/api/universities"] = { universities: [] };
    const { visible } = await visit("/");
    expect(visible).toContain("No campuses are available yet");
    expect(visible).not.toContain("Sample data.");
  });

  it("shows a campus with its places, escaped", async () => {
    const { status, visible } = await visit(campusUrl);
    expect(status).toBe(200);
    expect(visible).toContain("<title>Main Campus, Example University · Gibi Maps</title>");
    expect(visible).toContain("Central &lt;Reading&gt; Room");
    expect(visible).toContain(">Library<");
  });

  it("shows a withdrawal on the very next request, with a real 404", async () => {
    expect((await visit(campusUrl)).status).toBe(200);
    responses = { "/api/universities": { universities: [] } };
    const { status, visible } = await visit(campusUrl);
    expect(status).toBe(404);
    expect(visible).toContain("We couldn&#x27;t find that page");
    expect((await visit("/")).visible).not.toContain("Main Campus");
  });

  it.each(["/universities/%/campuses/main", "/universities/example-university/campuses/%ZZ", `${campusUrl}/places/%E0%A4`])(
    "rejects malformed encoding in %s before contacting the API",
    async (path) => {
      expect((await visit(path)).status).toBe(400);
      expect(keysSeen).toEqual([]);
    },
  );

  it("treats a percent-encoded address as the same campus", async () => {
    const { status, visible } = await visit("/universities/%65xample-university/campuses/main");
    expect(status).toBe(200);
    expect(visible).toContain("Main Campus");
  });

  it("answers 404 when a campus is withdrawn between the check and the page load", async () => {
    afterCheck = () => (responses = { "/api/universities": { universities: [] } });
    const { status, visible } = await visit(campusUrl);
    expect(status).toBe(404);
    expect(visible).toContain("We couldn&#x27;t find that page");
  });

  it.each(["/", campusUrl])("explains a failure between the check and loading %s", async (path) => {
    afterCheck = () => (backendDown = true);
    const { visible } = await visit(path);
    expect(visible).toContain("We couldn&#x27;t load this page");
    expect(visible).toContain("Something went wrong · Gibi Maps</title>");
  });

  it.each(["/nope", "/universities/Example-University/campuses/main", "/universities/a%2Fb/campuses/main"])(
    "answers 404 for %s",
    async (path) => {
      const { status, visible } = await visit(path);
      expect(status).toBe(404);
      expect(visible).toContain("We couldn&#x27;t find that page");
    },
  );

  it("identifies itself to the backend without showing the key to visitors", async () => {
    const res = await fetch(origin + campusUrl);
    expect(keysSeen).toEqual(["test-key", "test-key"]);
    expect(await res.text()).not.toContain("test-key");
  });

  it("is never cached", async () => {
    expect((await visit(campusUrl)).headers.get("cache-control")).toContain("no-store");
  });

  it("explains an outage with an error status, and recovers", async () => {
    backendDown = true;
    const { status, visible } = await visit(campusUrl);
    expect(status).toBe(503);
    expect(visible).toContain("We couldn&#x27;t load this page");
    backendDown = false;
    expect((await visit(campusUrl)).status).toBe(200);
  });
});

it("refuses to start without API_URL", async () => {
  const server = startFrontend(await freePort(), "");
  const [code] = (await once(server, "exit")) as [number | null];
  expect(code).toBe(1);
}, 15_000);
