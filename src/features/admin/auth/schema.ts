import { z } from "zod";

export const LoginSchema = z.object({
  // The login ID: any name or an email, case-insensitive. Stored in admin_user.email.
  email: z.string().trim().toLowerCase().min(1).max(254),
  // Upper bound keeps Argon2 work per request fixed.
  password: z.string().min(1).max(256),
});

export const CodeSchema = z.string().trim().min(6).max(40);

export const NewPasswordSchema = z.string().min(9).max(256);

export type AuthState = {
  step: "password" | "code" | "locked";
  error?: string;
  email?: string;
  /** Locked only: when sign-in opens again (ISO), and the visitor's IP. */
  until?: string;
  ip?: string;
};
