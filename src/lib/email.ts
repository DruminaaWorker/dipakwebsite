import type { ContactInput } from "@/content/schema";

export const emailConfigured = () =>
  !!(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL);

/** Sends the enquiry to the owner via Resend's REST API (plain text; visitor set as reply-to). */
export async function sendContactEmail(input: ContactInput) {
  const name = input.name.replace(/[\r\n]+/g, " ");
  const text = [
    `Name: ${name}`,
    `Email: ${input.email}`,
    `Project type: ${input.type || "—"}`,
    `Budget: ${input.budget || "—"}`,
    "",
    input.message,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL,
      to: [process.env.CONTACT_TO_EMAIL],
      reply_to: input.email,
      subject: `New project enquiry from ${name}`,
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}
