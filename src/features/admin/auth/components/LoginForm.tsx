"use client";

import { useActionState, useState } from "react";
import type { AuthState } from "../schema";
import { loginAction } from "../server/actions";

const label = "mono-label text-muted";
const field =
  "border-paper/35 focus:border-accent aria-[invalid=true]:border-accent text-paper w-full border-b bg-transparent py-3 text-[20px] transition-colors duration-300";

const COPY = {
  password: {
    count: "Step 1 of 2",
    title: "Sign in",
    note: "Use your login ID and password.",
    button: "Continue",
  },
  code: {
    count: "Step 2 of 2",
    title: "Enter your code",
    note: "Open your authenticator app and type the 6-digit code, or use a backup code.",
    button: "Sign in",
  },
};

export default function LoginForm({ initialStep }: { initialStep: AuthState["step"] }) {
  const [state, action, pending] = useActionState(loginAction, { step: initialStep });
  const [show, setShow] = useState(false);
  const copy = COPY[state.step];
  const invalid = {
    "aria-invalid": state.error ? true : undefined,
    "aria-describedby": state.error ? "login-error" : undefined,
  };
  return (
    <form action={action} className="flex w-full max-w-[440px] flex-col gap-9">
      <input type="hidden" name="step" value={state.step} />
      <header className="flex flex-col gap-4">
        <span className="mono-label text-accent">{copy.count}</span>
        <h2 className="headline text-[clamp(40px,4.4vw,64px)]">{copy.title}</h2>
        <p className="text-paper/70 m-0 text-[17px] leading-[1.5]">{copy.note}</p>
      </header>
      {state.step === "password" ? (
        <div key="password" className="flex flex-col gap-7">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className={label}>
              Login ID
            </label>
            <input
              id="email"
              name="email"
              autoCapitalize="none"
              autoComplete="username"
              spellCheck={false}
              required
              defaultValue={state.email}
              className={field}
              {...invalid}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className={label}>
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={256}
                className={`${field} pr-16`}
                {...invalid}
              />
              <button
                type="button"
                aria-label="Show password"
                aria-pressed={show}
                onClick={() => setShow(!show)}
                className="mono-label text-paper/70 hover:text-accent absolute inset-y-0 right-0 cursor-pointer px-2"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div key="code" className="flex flex-col gap-1">
          <label htmlFor="code" className={label}>
            Code
          </label>
          <input
            id="code"
            name="code"
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            required
            maxLength={40}
            autoFocus
            className={`${field} font-mono tracking-[.12em]`}
            {...invalid}
          />
        </div>
      )}
      {state.error && (
        <p
          id="login-error"
          role="alert"
          className="border-accent text-paper m-0 border-l-2 pl-4 text-[16px] leading-[1.5]"
        >
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mono-label bg-accent text-ink hover:bg-paper cursor-pointer px-[30px] py-[18px] text-[14px] transition-colors duration-300 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Checking…" : copy.button}
      </button>
    </form>
  );
}
