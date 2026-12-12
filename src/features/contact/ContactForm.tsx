"use client";

import { useState } from "react";
import { useForm, type FieldErrors, type Resolver } from "react-hook-form";
import type { z } from "zod";
import Frag from "@/components/ui/Frag";
import { BUDGETS, ContactSchema, PROJECT_TYPES } from "@/content/schema";

type Values = z.input<typeof ContactSchema>;
type Status = "idle" | "sending" | "sent" | "error" | "limited" | "offline";

// Same Zod schema the API uses, as a react-hook-form resolver (first message per field).
const resolver: Resolver<Values> = async (values) => {
  const r = ContactSchema.safeParse(values);
  if (r.success) return { values: r.data, errors: {} };
  const errors: FieldErrors<Values> = {};
  for (const i of r.error.issues) {
    const k = i.path[0] as keyof Values;
    errors[k] ??= { type: i.code, message: i.message };
  }
  return { values: {}, errors };
};

const NOTES: Record<Status, string> = {
  idle: "I’ll reply by email within 2 days.",
  sending: "I’ll reply by email within 2 days.",
  sent: "Thanks. I’ll reply by email within 2 days.",
  error: "Sorry, the message didn’t send. Please try again in a moment.",
  limited: "Too many messages from this connection. Please try again later.",
  offline: "The contact form isn’t available right now. Please try again later.",
};

const field =
  "w-full border-b border-paper/35 bg-transparent py-2.5 text-[20px] text-paper transition-colors duration-300 focus:border-accent aria-[invalid=true]:border-accent";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver,
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { name: "", email: "", type: "", budget: "", message: "", website: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        reset();
        setStatus("sent");
      } else setStatus(res.status === 429 ? "limited" : res.status === 503 ? "offline" : "error");
    } catch {
      setStatus("error");
    }
  });

  const nErr = Object.keys(errors).length;
  const note = nErr
    ? `Fix the ${nErr} highlighted field${nErr > 1 ? "s" : ""} above.`
    : NOTES[status];

  const err = (k: keyof Values) => (
    <span id={`${k}-err`} className="mono-label text-accent min-h-3.5">
      {errors[k]?.message}
    </span>
  );
  const a11y = (k: keyof Values) => ({
    id: k,
    "aria-invalid": !!errors[k],
    "aria-describedby": `${k}-err`,
  });

  return (
    <section data-sec="Form" className="bg-ink text-paper section-y px-[max(20px,4vw)]">
      <div className="border-paper/20 mb-[7vh] flex flex-wrap items-end justify-between gap-[4vw] border-t pt-[2.4vh]">
        <h2 className="headline text-[clamp(34px,7vw,110px)]">
          <Frag>Start a project</Frag>
        </h2>
        <span data-scr className="mono-label text-muted">
          (02) Contact form
        </span>
      </div>
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid grid-cols-1 gap-x-[3vw] gap-y-[4vh] md:grid-cols-2"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="mono-label text-muted">
            Name *
          </label>
          <input {...register("name")} {...a11y("name")} autoComplete="name" className={field} />
          {err("name")}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="mono-label text-muted">
            Email *
          </label>
          <input
            {...register("email")}
            {...a11y("email")}
            type="email"
            autoComplete="email"
            className={field}
          />
          {err("email")}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="type" className="mono-label text-muted">
            Project type
          </label>
          <select {...register("type")} {...a11y("type")} className={`${field} cursor-pointer`}>
            <option value="" className="bg-ink">
              Select one
            </option>
            {PROJECT_TYPES.map((o) => (
              <option key={o} value={o} className="bg-ink">
                {o}
              </option>
            ))}
          </select>
          {err("type")}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="budget" className="mono-label text-muted">
            Budget
          </label>
          <select {...register("budget")} {...a11y("budget")} className={`${field} cursor-pointer`}>
            <option value="" className="bg-ink">
              Select one
            </option>
            {BUDGETS.map((o) => (
              <option key={o} value={o} className="bg-ink">
                {o}
              </option>
            ))}
          </select>
          {err("budget")}
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <label htmlFor="message" className="mono-label text-muted">
            Message *
          </label>
          <textarea
            {...register("message")}
            {...a11y("message")}
            rows={5}
            className={`${field} min-h-[140px] resize-y leading-[1.5]`}
          />
          {err("message")}
        </div>
        {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Website</label>
          <input {...register("website")} id="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="mt-[1vh] flex flex-wrap items-center gap-[max(12px,2vw)] md:col-span-2">
          <button
            type="submit"
            data-cursor="Send"
            data-magnet
            disabled={status === "sending"}
            className={`mono-label text-ink hover:bg-paper cursor-pointer px-[30px] py-[18px] text-[14px] transition-colors duration-300 disabled:cursor-wait max-md:w-full ${status === "sent" ? "bg-paper" : "bg-accent"}`}
          >
            {status === "sending" ? "Sending…" : status === "sent" ? "Sent ✓" : "Send message"}
          </button>
          <span role="status" aria-live="polite" className="text-muted text-[16px]">
            {note}
          </span>
        </div>
      </form>
    </section>
  );
}
