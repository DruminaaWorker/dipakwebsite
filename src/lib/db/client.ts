import "server-only";
import postgres from "postgres";

const url = process.env.DATABASE_URL;

// Supabase transaction pooler: no prepared statements; up to 3 connections, so a page's queries run side by side.
// No pipelining either: the pooler hangs when parallel queries share the connection.
const sql = url
  ? postgres(url, {
      prepare: false,
      max: 3,
      max_pipeline: 1,
      idle_timeout: 120, // reconnecting costs most of a second
      connect_timeout: 5,
    })
  : null;

// After a network failure, skip the DB for a while so each render doesn't wait out the timeout again.
const NETWORK_ERRORS = new Set([
  "CONNECT_TIMEOUT",
  "ENOTFOUND",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EAI_AGAIN",
]);
let dbDownUntil = 0;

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
  if (!sql || Date.now() < dbDownUntil) return fallback;
  try {
    return await read();
  } catch (e) {
    const code = e && typeof e === "object" && "code" in e ? String(e.code) : undefined;
    if (code && NETWORK_ERRORS.has(code)) dbDownUntil = Date.now() + 30_000;
    console.error("db read failed", { name, error: e instanceof Error ? e.name : "unknown", code });
    return fallback;
  }
}
