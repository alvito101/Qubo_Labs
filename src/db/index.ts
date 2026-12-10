import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add your Neon PostgreSQL connection string to .env."
    );
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}

type DbInstance = ReturnType<typeof createDb>;

let cachedDb: DbInstance | null = null;

export function getDb(): DbInstance {
  if (!cachedDb) {
    cachedDb = createDb();
  }
  return cachedDb;
}
