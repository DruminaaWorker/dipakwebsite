import "server-only";
import postgres from "postgres";

const url = process.env.DATABASE_URL;

// Supabase transaction pooler: no prepared statements; one connection per serverless instance.
const sql = url
  ? postgres(url, { prepare: false, max: 1, idle_timeout: 20, connect_timeout: 10 })
  : null;

/** Thrown by a read when its row isn't there yet; errors are never cached, so the fallback isn't either. */
export class MissingRow extends Error {
  name = "MissingRow";
}

export const dbConfigured = () => sql !== null;

export function db() {
  if (!sql) throw new Error("DATABASE_URL is not set");
  return sql;
}

/** Runs a DB read; serves the bundled src/content value when there is no DB, no row or invalid data. */
export async function readOr<T>(name: string, fallback: T, read: () => Promise<T>): Promise<T> {
  if (!sql) return fallback;
  try {
    return await read();
  } catch (e) {
    const code = e && typeof e === "object" && "code" in e ? String(e.code) : undefined;
    console.error("db read failed", { name, error: e instanceof Error ? e.name : "unknown", code });
    return fallback;
  }
}
