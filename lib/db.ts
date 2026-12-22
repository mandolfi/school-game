import { neon } from "@neondatabase/serverless";

/**
 * Minimal database interface. Production uses the Neon HTTP driver; tests
 * use an in-process PGlite instance with the same SQL. Queries are always
 * parameterised ($1, $2, …): never interpolate values into the text.
 */
export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

const databaseUrl = process.env.DATABASE_URL?.trim();

export const dbConfigured: boolean = Boolean(databaseUrl);

function neonDb(url: string): Db {
  const sql = neon(url);
  return {
    async query<T>(text: string, params: unknown[] = []) {
      return (await sql.query(text, params)) as T[];
    },
  };
}

/** Shared production Db, or null when DATABASE_URL is missing (local build). */
export const db: Db | null = databaseUrl ? neonDb(databaseUrl) : null;
