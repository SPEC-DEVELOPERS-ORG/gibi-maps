import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createInMemoryRepository } from "./data/campus-repository.ts";
import { createPool, createPostgresRepository } from "./data/postgres-repository.ts";
import { sampleReleases } from "./data/sample-campuses.ts";

const config = loadConfig();

// Production never serves SAMPLE releases, even if the database has some.
const options = { allowSample: config.appEnv !== "production" };
const pool = config.databaseUrl ? createPool(config.databaseUrl) : undefined;
const repository = pool
  ? createPostgresRepository(pool, options)
  : createInMemoryRepository(sampleReleases, options);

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
  console.log(`backend listening on http://localhost:${config.port} (${config.appEnv}, ${pool ? "PostgreSQL" : "sample data in memory"})`);
});

// Drop clients that hold connections open by sending requests very slowly.
server.headersTimeout = 10_000;
server.requestTimeout = 30_000;

// Let in-flight requests finish when the host stops or redeploys the process.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => server.close(() => void pool?.end()));
}
