import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  // Upper bound keeps Argon2 work per request fixed.
  password: z.string().min(1).max(256),
});

export const CodeSchema = z.string().trim().min(6).max(40);

export const NewPasswordSchema = z.string().min(12).max(256);

export type AuthState = { step: "password" | "code"; error?: string };
