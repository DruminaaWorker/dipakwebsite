"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { primaryBtn, secondaryBtn } from "@/features/admin/shared/ui";
import { ACCEPT, MAX_UPLOAD_BYTES, withCsrf, type ActionResult } from "../schema";
import { finalizeUploadAction, signUploadAction } from "../server/actions";

/** Signed browser-direct upload to Cloudinary, then server-side verification. */
export default function UploadButton({
  csrf,
  replaceId,
  label = "Upload image",
  primary,
  onDone,
}: {
  csrf: string;
  replaceId?: string;
  label?: string;
  primary?: boolean;
  onDone?: (mediaId: string) => void;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function upload(file: File) {
    if (!ACCEPT.includes(file.type)) return setStatus("Use a JPG, PNG, WebP or AVIF image.");
    if (file.size > MAX_UPLOAD_BYTES) return setStatus("That file is over 10 MB.");
    setBusy(true);
    setStatus("Uploading…");
    try {
      const signed = await signUploadAction(withCsrf(csrf));
      if ("error" in signed) throw new Error(signed.error);
      const body = new FormData();
      for (const [k, v] of Object.entries(signed.fields)) body.set(k, v);
      body.set("file", file);
      const res = await fetch(signed.url, { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { public_id?: string };
      if (!res.ok || !json.public_id) throw new Error("Cloudinary refused the file.");
      const publicId = json.public_id;

      const fin = () =>
        finalizeUploadAction(withCsrf(csrf, { publicId, ...(replaceId ? { replaceId } : {}) }));
      // One retry: the file is already stored, so a lost response must not orphan it.
      const r: ActionResult = await fin().catch(fin);
      if (!r.ok) throw new Error(r.error);
      setStatus(replaceId ? "Replaced." : "Uploaded.");
      if (r.id) onDone?.(r.id);
      router.refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <span className="flex flex-wrap items-center">
      <label className={primary ? primaryBtn : secondaryBtn}>
        {busy ? "Uploading…" : label}
        <input
          ref={input}
          type="file"
          accept={ACCEPT.join(",")}
          disabled={busy}
          className="sr-only"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </label>
      <span aria-live="polite" className={status ? "ml-3 text-[15px]" : ""}>
        {status}
      </span>
    </span>
  );
}
