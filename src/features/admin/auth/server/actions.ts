"use server";

import "server-only";
import { redirect } from "next/navigation";
import { CodeSchema, LoginSchema, type AuthState } from "../schema";
import {
  cancelSecondFactor,
  loginPassword,
  loginSecondFactor,
  logout,
  logoutAll,
  type AuthResult,
} from "./service";
import { clientIp, requireAdmin, requireCsrf } from "./session";
import {
  confirmSetup,
  regenerateCodes,
  startSetup,
  type CodesResult,
  type SetupStart,
} from "./twofa";

const WRONG_PASSWORD = "Wrong login ID or password.";
const WRONG_CODE = "That code didn’t match. Codes change every 30 seconds.";
const WRONG_BACKUP = "That backup code isn’t valid or was already used.";
const EXPIRED = "Your sign-in timed out. Enter your password again.";
const FAILED = "Something went wrong. Try again.";

async function run(step: "password" | "code", fn: () => Promise<AuthResult>) {
  try {
    return await fn();
  } catch (e) {
    console.error("auth action failed", { step, error: e instanceof Error ? e.name : "unknown" });
    return { status: "error" as const };
  }
}

const locked = async (wait: number): Promise<AuthState> => ({
  step: "locked",
  until: new Date(Date.now() + wait * 1000).toISOString(),
  ip: await clientIp(),
});

const triesLeft = (n: number) =>
  `${n} ${n === 1 ? "try" : "tries"} left before sign-in is locked for a while.`;

export async function loginAction(prev: AuthState, form: FormData): Promise<AuthState> {
  if (form.has("back")) {
    await cancelSecondFactor().catch(() => null);
    return { step: "password" };
  }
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
  if (r.status === "ok") return { step: "code" };
  if (r.status === "locked") return locked(r.wait);
  const error = r.status === "invalid" ? `${WRONG_PASSWORD} ${triesLeft(r.triesLeft)}` : FAILED;
  return { step: "password", error, email };
}

async function codeStep(form: FormData): Promise<AuthState> {
  const parsed = CodeSchema.safeParse(form.get("code"));
  const wrong = /^\d*$/.test(parsed.data ?? "") ? WRONG_CODE : WRONG_BACKUP;
  if (!parsed.success) return { step: "code", error: wrong };
  const r = await run("code", () => loginSecondFactor(parsed.data));
  if (r.status === "ok") redirect("/admin");
  if (r.status === "locked") return locked(r.wait);
  // Only a wrong code keeps the code step; timeouts and errors restart from the password.
  if (r.status === "invalid") return { step: "code", error: `${wrong} ${triesLeft(r.triesLeft)}` };
  return { step: "password", error: r.status === "expired" ? EXPIRED : FAILED };
}

async function owner(form: FormData) {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  return { adminId: s.adminId, ip: await clientIp() };
}

const logged = (step: string) => (e: unknown) => {
  console.error("2fa action failed", { step, error: e instanceof Error ? e.name : "unknown" });
  return { ok: false as const, error: FAILED };
};

/** Settings › Security › Set up again, step 1: a QR code and key for a new secret. */
export async function startTotpSetupAction(
  form: FormData,
): Promise<({ ok: true } & SetupStart) | { ok: false; error: string }> {
  const actor = await owner(form);
  return startSetup(actor).then((r) => ({ ok: true as const, ...r }), logged("start"));
}

/** Step 2: the first code from the new secret. Only then does it replace the old one. */
export async function confirmTotpSetupAction(form: FormData): Promise<CodesResult> {
  const actor = await owner(form);
  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { ok: false, error: "Enter the 6-digit code from the app." };
  return confirmSetup(actor, code).catch(logged("confirm"));
}

export async function newBackupCodesAction(form: FormData): Promise<CodesResult> {
  const actor = await owner(form);
  return regenerateCodes(actor).then((codes) => ({ ok: true as const, codes }), logged("codes"));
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
