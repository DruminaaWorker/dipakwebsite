"use client";

import { useRef, useState } from "react";
import { withCsrf } from "@/features/admin/media/schema";
import { timeAgo } from "@/features/admin/shared/time";
import {
  cardClass,
  inputClass,
  primaryBtn,
  secondaryBtn,
  useFeedback,
} from "@/features/admin/shared/ui";
import {
  confirmTotpSetupAction,
  newBackupCodesAction,
  startTotpSetupAction,
} from "../server/actions";

type Step = "qr" | "code" | "codes";
const FAILED = { ok: false as const, error: "Something went wrong. Nothing was changed." };
const small = "min-h-8 px-3 py-1 text-[12.5px]";

/** Authenticator status, backup codes and the fixed sign-in rules, with "Set up again" and "New backup codes". */
export default function Security({
  csrf,
  setAt,
  codesLeft,
  rules,
}: {
  csrf: string;
  setAt: Date;
  codesLeft: number;
  rules: { label: string; value: string }[];
}) {
  const { confirm, toast } = useFeedback();
  const dialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState({ setAt, codesLeft });
  const [step, setStep] = useState<Step>("qr");
  const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const open = (first: Step) => {
    setStep(first);
    setCode("");
    setError("");
    setSaved(false);
    dialog.current?.showModal();
  };

  const setUpAgain = async () => {
    setBusy(true);
    const r = await startTotpSetupAction(withCsrf(csrf)).catch(() => FAILED);
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    setSetup({ secret: r.secret, qr: r.qr });
    open("qr");
  };

  const verify = async () => {
    setBusy(true);
    const r = await confirmTotpSetupAction(withCsrf(csrf, { code })).catch(() => FAILED);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setError("");
    setCodes(r.codes);
    setInfo({ setAt: new Date(), codesLeft: r.codes.length });
    setStep("codes");
  };

  const newCodes = async () => {
    const ok = await confirm({
      title: "Make new backup codes?",
      body: "Your current backup codes stop working at once.",
      label: "Make new codes",
    });
    if (!ok) return;
    setBusy(true);
    const r = await newBackupCodesAction(withCsrf(csrf)).catch(() => FAILED);
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    setSetup(null);
    setCodes(r.codes);
    setInfo((i) => ({ ...i, codesLeft: r.codes.length }));
    open("codes");
  };

  const text = () => `Portfolio admin backup codes. Each works once.\n\n${codes.join("\n")}\n`;
  const copy = (value: string, what: string) =>
    navigator.clipboard
      .writeText(value)
      .then(() => toast({ text: `${what} copied` }))
      .catch(() => toast({ text: "Couldn’t copy. Select the text instead.", error: true }));
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text()], { type: "text/plain" }));
    a.download = "portfolio-admin-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className={`${cardClass} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3.5 p-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="border-accent/35 bg-accent/12 text-accent flex size-9 items-center justify-center rounded-[9px] border font-mono text-[10px]"
          >
            2FA
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[13.5px] font-medium">
              Authenticator app <span className="text-accent font-normal">· On</span>
            </span>
            <span suppressHydrationWarning className="text-muted text-[12px]">
              Set up {timeAgo(info.setAt)} · {info.codesLeft} of 10 backup codes left
            </span>
          </span>
        </div>
        <span className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={newCodes}
            className={`${secondaryBtn} ${small}`}
          >
            New backup codes
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={setUpAgain}
            className={`${secondaryBtn} ${small}`}
          >
            Set up again
          </button>
        </span>
      </div>
      <dl className="m-0">
        {rules.map((r) => (
          <div
            key={r.label}
            className="border-line flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 border-t px-4 py-3 text-[13px]"
          >
            <dt className="text-ink/70">{r.label}</dt>
            <dd className="m-0 text-right">{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="border-line bg-field text-muted m-0 border-t px-4 py-3 text-[12.5px] leading-[1.55]">
        There’s no password reset page. To reset, delete the admin account and run{" "}
        <code className="text-ink/80 font-mono text-[11.5px]">scripts/create-admin.ts</code> again.
        Keep <code className="text-ink/80 font-mono text-[11.5px]">ADMIN_ENCRYPTION_KEY</code>{" "}
        unchanged or the code step stops working.
      </p>

      <dialog
        ref={dialog}
        aria-labelledby="twofa-title"
        // New codes are already active: don't let Escape throw them away unseen.
        onCancel={(e) => step === "codes" && !saved && e.preventDefault()}
        // Chrome may close it anyway (Escape without a recent click): bring it back.
        onClose={(e) => step === "codes" && !saved && e.currentTarget.showModal()}
        className="border-line-strong bg-surface text-ink m-auto w-[calc(100%-40px)] max-w-[460px] rounded-[14px] border p-0 shadow-[0_24px_60px_rgba(0,0,0,.5)] backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-4 p-[22px]">
          {step !== "codes" && (
            <p className="text-faint m-0 font-mono text-[11px]">
              Step {step === "qr" ? 1 : 2} of 3
            </p>
          )}
          {step === "qr" && setup && (
            <>
              <h2 id="twofa-title" className="m-0 text-[18px] font-semibold tracking-[-.01em]">
                Scan with your authenticator app
              </h2>
              <p className="text-ink/70 m-0 text-[13.5px] leading-[1.55]">
                Your current app keeps working until you confirm a code from the new one.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the server, nothing to optimise */}
              <img
                src={setup.qr}
                alt="QR code for the new authenticator key"
                width={200}
                height={200}
                className="self-center rounded-lg bg-white p-2"
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-muted text-[12px]">Can’t scan it? Enter this key:</span>
                <span className="flex gap-2">
                  <code className="bg-field border-line flex-1 rounded-lg border px-3 py-2 font-mono text-[13px] break-all">
                    {setup.secret.match(/.{1,4}/g)!.join(" ")}
                  </code>
                  <button
                    type="button"
                    onClick={() => copy(setup.secret, "Key")}
                    className={`${secondaryBtn} ${small}`}
                  >
                    Copy
                  </button>
                </span>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => dialog.current?.close()}
                  className={secondaryBtn}
                >
                  Cancel
                </button>
                <button type="button" onClick={() => setStep("code")} className={primaryBtn}>
                  Next
                </button>
              </div>
            </>
          )}
          {step === "code" && (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                verify();
              }}
            >
              <h2 id="twofa-title" className="m-0 text-[18px] font-semibold tracking-[-.01em]">
                Enter the code it shows
              </h2>
              <label className="flex flex-col gap-1.5 text-[13px]">
                6-digit code
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={7}
                  autoFocus
                  aria-invalid={!!error || undefined}
                  aria-describedby={error ? "twofa-error" : undefined}
                  className={`${inputClass} font-mono text-[18px] tracking-[.3em]`}
                />
              </label>
              {error && (
                <p id="twofa-error" role="alert" className="text-danger m-0 text-[13px]">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setStep("qr")} className={secondaryBtn}>
                  Back
                </button>
                <button
                  type="submit"
                  disabled={busy || code.trim().length < 6}
                  className={primaryBtn}
                >
                  {busy ? "Checking…" : "Confirm"}
                </button>
              </div>
            </form>
          )}
          {step === "codes" && (
            <>
              {/* Only the setup flow has steps; "New backup codes" opens here directly. */}
              {setup && <p className="text-faint m-0 font-mono text-[11px]">Step 3 of 3</p>}
              <h2 id="twofa-title" className="m-0 text-[18px] font-semibold tracking-[-.01em]">
                Save your backup codes
              </h2>
              <p className="text-ink/70 m-0 text-[13.5px] leading-[1.55]">
                Each code signs you in once if you lose your phone. They won’t be shown again, and
                any older codes no longer work.
              </p>
              <ol
                aria-label="Backup codes"
                className="bg-field border-line m-0 grid list-none grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg border p-3.5 font-mono text-[13px]"
              >
                {codes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
              <span className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copy(codes.join("\n"), "Backup codes")}
                  className={`${secondaryBtn} ${small}`}
                >
                  Copy all
                </button>
                <button type="button" onClick={download} className={`${secondaryBtn} ${small}`}>
                  Download .txt
                </button>
              </span>
              <label className="flex items-center gap-2 text-[13.5px]">
                <input
                  type="checkbox"
                  checked={saved}
                  onChange={(e) => setSaved(e.target.checked)}
                  className="accent-accent size-4"
                />
                I’ve saved these codes somewhere safe
              </label>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!saved}
                  onClick={() => {
                    dialog.current?.close();
                    setCodes([]);
                    setSetup(null);
                    toast({ text: "Done. Your sign-in is updated." });
                  }}
                  className={primaryBtn}
                >
                  Finish
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
