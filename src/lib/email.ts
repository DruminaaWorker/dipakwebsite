import nodemailer from "nodemailer";
import type { ContactInput } from "@/content/schema";

const smtpConfigured = () =>
  !!(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.CONTACT_FROM_EMAIL
  );

export const emailConfigured = () => smtpConfigured() && !!process.env.CONTACT_TO_EMAIL;

function transport() {
  const port = Number(process.env.SMTP_PORT) || 465;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 = implicit TLS; 587 upgrades via STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

/** Sends the enquiry to the owner over SMTP (plain text; visitor set as reply-to). */
export async function sendContactEmail(input: ContactInput) {
  const name = oneLine(input.name);
  const text = [
    `Name: ${name}`,
    `Email: ${input.email}`,
    `Project type: ${input.type || "—"}`,
    `Budget: ${input.budget || "—"}`,
    "",
    input.message,
  ].join("\n");

  await transport().sendMail({
    from: process.env.CONTACT_FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL,
    replyTo: input.email,
    subject: `New project enquiry from ${name}`,
    text,
  });
}

/** The owner's reply to a visitor, plain text, with their original message quoted below. */
export async function sendReply(r: { to: string; body: string; original: string; sentAt: Date }) {
  if (!smtpConfigured()) throw new Error("SMTP is not configured");
  const quoted = r.original.split("\n").map((l) => `> ${l}`);
  await transport().sendMail({
    from: process.env.CONTACT_FROM_EMAIL,
    to: oneLine(r.to),
    subject: "Re: your project enquiry",
    text: [r.body, "", `On ${r.sentAt.toUTCString()} you wrote:`, ...quoted].join("\n"),
  });
}
