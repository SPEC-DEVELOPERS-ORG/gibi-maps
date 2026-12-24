import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createInMemoryRepository } from "./data/campus-repository.ts";
import { sampleReleases } from "./data/sample-campuses.ts";

const config = loadConfig();

// Until GM-02 lands PostgreSQL, the API serves fictional SAMPLE data.
// In production the repository drops SAMPLE releases, so the directory is empty.
const repository = createInMemoryRepository(sampleReleases, {
  allowSample: config.appEnv !== "production",
});

const app = createApp({
  repository,
  corsOrigins: config.corsOrigins,
  trustProxyHops: config.trustProxyHops,
  frontendApiKey: config.frontendApiKey,
  // Interactive docs are a developer tool, so production does not serve them.
  docs: config.appEnv !== "production",
});

// Express 5 also calls this callback when listening fails, passing the error.
const server = app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`backend listening on http://localhost:${config.port} (${config.appEnv})`);
});

// Drop clients that hold connections open by sending requests very slowly.
server.headersTimeout = 10_000;
server.requestTimeout = 30_000;

// Let in-flight requests finish when the host stops or redeploys the process.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => server.close());
}
