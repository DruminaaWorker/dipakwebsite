import "server-only";
import { createHash } from "node:crypto";

// Server-only Cloudinary access without the SDK: upload signing, resource lookup, deletion.
export const FORMATS = ["jpg", "png", "webp", "avif"] as const;
export const MAX_BYTES = 10 * 1024 * 1024;
export const PUBLIC_ID = /^portfolio\/[0-9a-f-]{36}$/;
// Re-encodes the stored original (caps size, drops camera metadata).
const INCOMING = "c_limit,w_4000,h_4000";

function config() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) throw new Error("Cloudinary is not configured");
  return { cloud, key, secret };
}

/** Cloudinary signature: sorted `k=v` pairs joined by `&`, secret appended, SHA-1 hex. */
export function sign(params: Record<string, string>, secret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(payload + secret).digest("hex");
}

/** Fields for a browser-direct signed upload; the browser can't change any signed value. */
export function signUpload(publicId: string) {
  const { cloud, key, secret } = config();
  const params = {
    allowed_formats: FORMATS.join(","),
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: INCOMING,
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    fields: { ...params, api_key: key, signature: sign(params, secret) },
  };
}

function admin(path: string, init?: RequestInit) {
  const { cloud, key, secret } = config();
  return fetch(`https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload${path}`, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
  });
}

export type Resource = { format: string; bytes: number; width: number; height: number };

/** What Cloudinary actually stored for `publicId`, or null if nothing is there. */
export async function getResource(publicId: string): Promise<Resource | null> {
  const r = await admin(`/${publicId.split("/").map(encodeURIComponent).join("/")}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`cloudinary lookup ${r.status}`);
  const { format, bytes, width, height } = (await r.json()) as Resource;
  return { format, bytes, width, height };
}

export async function destroy(publicId: string) {
  const r = await admin(`?public_ids[]=${encodeURIComponent(publicId)}&invalidate=true`, {
    method: "DELETE",
  });
  if (!r.ok) throw new Error(`cloudinary delete ${r.status}`);
}

/** Untransformed delivery URL; the next/image loader adds f_auto,q_auto,w_<n>. */
export const deliveryUrl = (publicId: string) =>
  `https://res.cloudinary.com/${config().cloud}/image/upload/${publicId}`;

export const isAllowed = (r: Resource) =>
  (FORMATS as readonly string[]).includes(r.format) && r.bytes > 0 && r.bytes <= MAX_BYTES;
