"use server";

import "server-only";
import { redirect } from "next/navigation";
import { CodeSchema, LoginSchema, type AuthState } from "../schema";
import { loginPassword, loginSecondFactor, logout, logoutAll, type AuthResult } from "./service";
import { requireAdmin, requireCsrf } from "./session";

const INVALID = "Invalid credentials.";
const LOCKED = "Too many attempts. Try again later.";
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

const message = (r: AuthResult | "error") =>
  ({ locked: LOCKED, error: FAILED, expired: EXPIRED, invalid: INVALID, ok: "" })[r];

export async function loginAction(prev: AuthState, form: FormData): Promise<AuthState> {
  return form.get("step") === "code" ? codeStep(form) : passwordStep(form);
}

async function passwordStep(form: FormData): Promise<AuthState> {
  const parsed = LoginSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return { step: "password", error: INVALID };
  const r = await run("password", () => loginPassword(parsed.data.email, parsed.data.password));
  return r === "ok" ? { step: "code" } : { step: "password", error: message(r) };
}

async function codeStep(form: FormData): Promise<AuthState> {
  const parsed = CodeSchema.safeParse(form.get("code"));
  if (!parsed.success) return { step: "code", error: INVALID };
  const r = await run("code", () => loginSecondFactor(parsed.data));
  if (r === "ok") redirect("/admin");
  // Only a wrong code keeps the code step; timeouts, lockouts and errors restart from the password.
  return { step: r === "invalid" ? "code" : "password", error: message(r) };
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
