import { fileURLToPath } from "node:url";
import { runner } from "node-pg-migrate";

/** Applies every new file in `db/migrations/`, all together or not at all. */
export async function migrate(databaseUrl: string, log: (message: string) => void = console.log) {
  await runner({
    databaseUrl,
    dir: fileURLToPath(new URL("../db/migrations", import.meta.url)),
    direction: "up",
    migrationsTable: "schema_migrations",
    singleTransaction: true,
    log,
  });
}
