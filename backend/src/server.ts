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

createApp({ repository, corsOrigins: config.corsOrigins }).listen(config.port, () => {
  console.log(`backend listening on http://localhost:${config.port} (${config.appEnv})`);
});
