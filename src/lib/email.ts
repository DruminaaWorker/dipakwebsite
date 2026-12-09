import nodemailer from "nodemailer";
import type { ContactInput } from "@/content/schema";

export const emailConfigured = () =>
  !!(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.CONTACT_TO_EMAIL &&
    process.env.CONTACT_FROM_EMAIL
  );

/** Sends the enquiry to the owner over SMTP (plain text; visitor set as reply-to). */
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

  const port = Number(process.env.SMTP_PORT) || 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 = implicit TLS; 587 upgrades via STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });

  await transporter.sendMail({
    from: process.env.CONTACT_FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL,
    replyTo: input.email,
    subject: `New project enquiry from ${name}`,
    text,
  });
}
