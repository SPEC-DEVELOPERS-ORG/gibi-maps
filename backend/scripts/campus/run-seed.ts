import { createPool } from "../../src/data/postgres-repository.ts";
import { assertSampleAllowed, seedSample } from "./seed-sample.ts";

assertSampleAllowed(process.env.APP_ENV);
const url = process.env.OPERATOR_DATABASE_URL;
if (!url) throw new Error("OPERATOR_DATABASE_URL is not set (see backend/.env.example)");
const pool = createPool(url);
try {
  await seedSample(pool);
} finally {
  await pool.end();
}
