import { rejectReason, withCsrf, type ActionResult } from "./schema";
import { finalizeUploadAction, signUploadAction } from "./server/actions";

/** Signed browser-direct upload to Cloudinary, then server-side verification. */
export async function uploadImage(
  csrf: string,
  file: File,
  replaceId?: string,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const reason = rejectReason(file);
  if (reason) return { ok: false, error: reason };
  try {
    const signed = await signUploadAction(withCsrf(csrf));
    if ("error" in signed) return { ok: false, error: signed.error };
    const body = new FormData();
    for (const [k, v] of Object.entries(signed.fields)) body.set(k, v);
    body.set("file", file);
    const res = await fetch(signed.url, { method: "POST", body });
    const json = (await res.json().catch(() => ({}))) as { public_id?: string };
    if (!res.ok || !json.public_id)
      return { ok: false, error: "The image service refused the file." };

    const fields = {
      publicId: json.public_id,
      name: file.name,
      ...(replaceId ? { replaceId } : {}),
    };
    const fin = () => finalizeUploadAction(withCsrf(csrf, fields));
    // One retry: the file is already stored, so a lost response must not orphan it.
    const r: ActionResult = await fin().catch(fin);
    return r.ok ? { ok: true, id: r.id ?? replaceId ?? "" } : r;
  } catch {
    return { ok: false, error: "Upload failed. Check your connection and try again." };
  }
}
