import { z } from "zod";

export const STATUSES = ["new", "replied", "client", "spam"] as const;
export type Status = (typeof STATUSES)[number];
export const statusLabel = (s: Status) => s[0].toUpperCase() + s.slice(1);

export const RETENTION_DAYS = ["30", "90", "180", "365"] as const;
/** Deleted messages stay in the trash this long, then are removed for good. */
export const TRASH_DAYS = 30;
export const PAGE_SIZE = 50;

const one = z.string().trim();

/** Inbox list filters from the URL. Anything malformed falls back to "no filter". */
export const FilterSchema = z.object({
  q: one.max(200).catch(""),
  status: z.enum(STATUSES).optional().catch(undefined),
  unread: z.literal("1").optional().catch(undefined),
  archived: z.literal("1").optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type Filters = z.infer<typeof FilterSchema>;

export const ReplySchema = z.object({
  body: one.min(1, "Write a reply first.").max(10_000, "Keep replies under 10,000 characters."),
});

export type InboxSettings = { retentionDays: number | null; alertEmail: boolean };
export const DEFAULT_SETTINGS: InboxSettings = { retentionDays: null, alertEmail: true };

/** The settings form: "" retention = keep forever; an unticked checkbox is simply absent. */
export const SettingsFormSchema = z.object({
  retentionDays: z
    .union([z.literal(""), z.enum(RETENTION_DAYS)])
    .transform((v) => (v ? Number(v) : null)),
  alertEmail: z
    .literal("on")
    .nullable()
    .transform((v) => v === "on"),
});

/** The stored JSON, re-checked on read so a bad row can't break the inbox. */
export const StoredSettingsSchema = z.object({
  retentionDays: z.number().int().positive().nullable(),
  alertEmail: z.boolean(),
});

export type ActionResult = { ok: true } | { ok: false; error: string };

export type MessageSummary = {
  id: string;
  name: string;
  email: string;
  status: Status;
  preview: string;
  read: boolean;
  createdAt: Date;
};

export type Message = MessageSummary & {
  projectType: string;
  budget: string;
  body: string;
  archived: boolean;
  replies: { id: string; body: string; sentAt: Date }[];
};

/** One line, for email header values: CR/LF would let a value start a new header. */
export const headerSafe = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export const daysAgo = (days: number, now = Date.now()) => new Date(now - days * 86_400_000);

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
/** Owner's local time (Ahmedabad), the same on the server and in the browser. */
export const formatDate = (d: Date) => dateFormat.format(d);

/** Escapes LIKE wildcards so a search for "50%" means the text "50%". */
export const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;
