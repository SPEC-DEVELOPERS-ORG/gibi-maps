import { migrate } from "./migrate.ts";

// The migration owner needs more privileges than the API login.
const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error("MIGRATION_DATABASE_URL is not set (see backend/.env.example)");
await migrate(url);
