import { existsSync } from "node:fs";
import path from "node:path";

/** Whether an owner-supplied file exists under /public (build-time; server-only). */
export const fileExists = (rel: string) => existsSync(path.join(process.cwd(), "public", rel));
