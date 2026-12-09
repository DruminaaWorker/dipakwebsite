"use client";

import { useActionState } from "react";
import type { AuthState } from "../schema";
import { loginAction } from "../server/actions";

const label = "mono-label text-muted flex flex-col gap-2";
const field =
  "border-paper/30 focus:border-accent text-paper w-full border bg-transparent px-4 py-3 text-[17px] normal-case outline-none";

export default function LoginForm({ initialStep }: { initialStep: AuthState["step"] }) {
  const [state, action, pending] = useActionState(loginAction, { step: initialStep });
  return (
    <form action={action} className="flex w-full max-w-[420px] flex-col gap-6">
      <input type="hidden" name="step" value={state.step} />
      {state.step === "password" ? (
        <div key="password" className="flex flex-col gap-6">
          <label className={label}>
            Email
            <input name="email" type="email" autoComplete="username" required className={field} />
          </label>
          <label className={label}>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={256}
              className={field}
            />
          </label>
        </div>
      ) : (
        <label key="code" className={label}>
          Authenticator code or backup code
          <input
            name="code"
            autoComplete="one-time-code"
            required
            maxLength={40}
            autoFocus
            className={field}
          />
        </label>
      )}
      {state.error && (
        <p role="alert" className="text-accent m-0 text-[15px]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mono-label bg-accent text-ink hover:bg-paper cursor-pointer px-[22px] py-4 disabled:opacity-60"
      >
        {state.step === "password" ? "Continue" : "Sign in"}
      </button>
    </form>
  );
}
