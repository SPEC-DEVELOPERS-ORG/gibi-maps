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

if (import.meta.main) {
  // Creating tables and roles needs more rights than the API has, so this is
  // never DATABASE_URL.
  const url = process.env.MIGRATION_DATABASE_URL;
  if (!url) throw new Error("MIGRATION_DATABASE_URL is not set (see backend/.env.example)");
  await migrate(url);
}
