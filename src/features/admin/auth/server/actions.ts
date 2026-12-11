"use server";

import "server-only";
import { redirect } from "next/navigation";
import { CodeSchema, LoginSchema, type AuthState } from "../schema";
import { loginPassword, loginSecondFactor, logout, logoutAll, type AuthResult } from "./service";
import { requireAdmin, requireCsrf } from "./session";

const WRONG_PASSWORD = "Wrong login ID or password. Check both and try again.";
const WRONG_CODE = "That code didn't work. Wait for a new one and try again.";
const LOCKED = "Too many wrong attempts. Wait at least 15 minutes, then try again.";
const FAILED = "Something went wrong. Try again.";

async function run(step: AuthState["step"], fn: () => Promise<AuthResult>) {
  try {
    return await fn();
  } catch (e) {
    console.error("auth action failed", { step, error: e instanceof Error ? e.name : "unknown" });
    return "error" as const;
  }
}

const EXPIRED = "Your sign-in timed out. Enter your password again.";

const message = (r: AuthResult | "error", invalid: string) =>
  ({ locked: LOCKED, error: FAILED, expired: EXPIRED, invalid, ok: "" })[r];

export async function loginAction(prev: AuthState, form: FormData): Promise<AuthState> {
  return form.get("step") === "code" ? codeStep(form) : passwordStep(form);
}

async function passwordStep(form: FormData): Promise<AuthState> {
  const typed = form.get("email");
  // Sent back so a failed try doesn't clear the login ID field.
  const email = typeof typed === "string" ? typed : undefined;
  const parsed = LoginSchema.safeParse({
    email,
    password: form.get("password"),
  });
  if (!parsed.success) return { step: "password", error: WRONG_PASSWORD, email };
  const r = await run("password", () => loginPassword(parsed.data.email, parsed.data.password));
  return r === "ok"
    ? { step: "code" }
    : { step: "password", error: message(r, WRONG_PASSWORD), email };
}

async function codeStep(form: FormData): Promise<AuthState> {
  const parsed = CodeSchema.safeParse(form.get("code"));
  if (!parsed.success) return { step: "code", error: WRONG_CODE };
  const r = await run("code", () => loginSecondFactor(parsed.data));
  if (r === "ok") redirect("/admin");
  // Only a wrong code keeps the code step; timeouts, lockouts and errors restart from the password.
  return { step: r === "invalid" ? "code" : "password", error: message(r, WRONG_CODE) };
}

export async function logoutAction(form: FormData) {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  await logout(s);
  redirect("/admin/login");
}

export async function logoutAllAction(form: FormData) {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  await logoutAll(s);
  redirect("/admin/login");
}
