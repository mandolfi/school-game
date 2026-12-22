import { PGlite } from "@electric-sql/pglite";
import type { Db } from "../lib/db.ts";
import { ensureSchema } from "../lib/schema.ts";

/** Fresh in-memory Postgres with the real schema. */
export async function testDb(): Promise<Db> {
  const pg = new PGlite();
  const db: Db = {
    async query<T>(text: string, params: unknown[] = []) {
      return (await pg.query(text, params)).rows as T[];
    },
  };
  await ensureSchema(db);
  return db;
}
