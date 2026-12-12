"use client";

import { useActionState, useState } from "react";
import {
  FormField,
  fieldProps,
  inputClass,
  primaryBtn,
  secondaryBtn,
} from "@/features/admin/shared/ui";
import type { AuthState } from "../schema";
import { loginAction } from "../server/actions";

const h1 = "m-0 text-[26px] font-semibold tracking-[-.02em]";
const note = "text-muted m-0 text-[14px] leading-[1.55]";
const textBtn = "text-muted hover:text-ink cursor-pointer py-1 text-[13px]";

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function LoginForm({ initialStep }: { initialStep: AuthState["step"] }) {
  const [state, action, pending] = useActionState(loginAction, { step: initialStep });
  const [show, setShow] = useState(false);
  const [backup, setBackup] = useState(false);

  if (state.step === "locked")
    return (
      <div role="alert" className="flex flex-col gap-4">
        <h1 className={h1}>Too many attempts</h1>
        <p className={note}>
          Five wrong tries in 15 minutes lock sign-in from that IP address. Twenty in an hour, from
          anywhere, lock it for everyone.
        </p>
        <p className="border-line text-faint m-0 rounded-lg border p-3 font-mono text-[12px]">
          IP {state.ip} · locked until {state.until && time(state.until)}
        </p>
        <button
          type="button"
          onClick={() => location.assign("/admin/login")}
          className={`${secondaryBtn} h-10`}
        >
          Back to sign in
        </button>
      </div>
    );

  const error = state.error && (
    <p id="login-error" role="alert" className="text-danger m-0 text-[13px] leading-[1.45]">
      {state.error}
    </p>
  );
  const invalid = {
    "aria-invalid": state.error ? true : undefined,
    "aria-describedby": state.error ? "login-error" : undefined,
  };
  const submit = (label: string) => (
    <button type="submit" disabled={pending} className={`${primaryBtn} h-11 text-[14px]`}>
      {pending ? "Checking…" : label}
    </button>
  );

  if (state.step === "password")
    return (
      <form key="password" action={action} className="flex flex-col gap-4">
        <input type="hidden" name="step" value="password" />
        <header className="flex flex-col gap-1.5">
          <h1 className={h1}>Sign in</h1>
          <p className={note}>Owner account only.</p>
        </header>
        <FormField label="Login ID" name="email">
          <input
            {...fieldProps("email")}
            {...invalid}
            autoCapitalize="none"
            autoComplete="username"
            spellCheck={false}
            required
            defaultValue={state.email}
            className={`${inputClass} h-[42px]`}
          />
        </FormField>
        <FormField label="Password" name="password">
          <div className="relative">
            <input
              {...fieldProps("password")}
              {...invalid}
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              maxLength={256}
              className={`${inputClass} h-[42px] pr-16`}
            />
            <button
              type="button"
              aria-label="Show password"
              aria-pressed={show}
              onClick={() => setShow(!show)}
              className={`${textBtn} absolute inset-y-0 right-0 px-3`}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
        </FormField>
        {error}
        {submit("Continue")}
      </form>
    );

  return (
    <form key="code" action={action} className="flex flex-col gap-4">
      <input type="hidden" name="step" value="code" />
      <header className="flex flex-col gap-1.5">
        <h1 className={h1}>Two-step check</h1>
        <p className={note}>
          {backup
            ? "Enter one of your backup codes. Each code works once."
            : "Enter the 6-digit code from your authenticator app."}
        </p>
      </header>
      <FormField label={backup ? "Backup code" : "6-digit code"} name="code">
        <input
          key={String(backup)}
          {...fieldProps("code")}
          {...invalid}
          autoComplete="one-time-code"
          autoCapitalize="characters"
          inputMode={backup ? "text" : "numeric"}
          spellCheck={false}
          required
          maxLength={backup ? 40 : 6}
          placeholder={backup ? "XXXX-XXXX-XXXX-XXXX" : "000000"}
          autoFocus
          className={`${inputClass} h-[52px] font-mono ${backup ? "tracking-[.06em]" : "text-[22px]! tracking-[.3em]"}`}
        />
      </FormField>
      {error}
      {submit("Verify")}
      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          onClick={() => setBackup(!backup)}
          className="text-accent hover:text-ink cursor-pointer py-1 text-[13px]"
        >
          {backup ? "Use authenticator code" : "Use a backup code instead"}
        </button>
        <button
          type="submit"
          name="back"
          value="1"
          formNoValidate
          disabled={pending}
          className={textBtn}
        >
          Back
        </button>
      </div>
    </form>
  );
}
