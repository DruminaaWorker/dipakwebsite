-- Master database setup: db/migrations/0001 to 0007 in one file. Paste into the Supabase SQL Editor and run.
-- Safe to re-run: creates only what is missing and never deletes rows. It does not alter existing tables'
-- columns, so schema changes still need a new file in db/migrations (and the same change here).

begin;

-- ===== 0001_content =====

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table if not exists projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  status      text not null default 'draft' check (status in ('draft', 'published')),
  featured    boolean not null default false,
  sort_order  integer not null default 0,
  data        jsonb not null,   -- remaining ProjectSchema fields, validated by Zod on write and read
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);
create index if not exists projects_published_idx on projects (sort_order)
  where status = 'published' and deleted_at is null;

create table if not exists content_sections (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique check (key ~ '^[a-z]+\.[a-z_]+$'),
  data        jsonb not null,   -- validated by the matching Zod schema
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace trigger projects_updated_at before update on projects
  for each row execute function set_updated_at();
create or replace trigger content_sections_updated_at before update on content_sections
  for each row execute function set_updated_at();

-- Deny-all through the Supabase Data API: RLS on, no policies, no grants.
alter table projects enable row level security;
alter table content_sections enable row level security;
revoke all on projects, content_sections from anon, authenticated;
revoke execute on function set_updated_at() from anon, authenticated, public;

-- ===== 0002_auth =====

create table if not exists admin_user (
  id               uuid primary key default gen_random_uuid(),
  singleton        boolean not null default true unique check (singleton),  -- at most one admin
  email            text not null unique check (email = lower(email)),
  password_hash    text not null,                 -- Argon2id (encoded string)
  totp_secret_enc  text not null,                 -- AES-256-GCM with ADMIN_ENCRYPTION_KEY
  totp_last_step   bigint not null default 0,     -- blocks reuse of a code
  backup_codes     text[] not null default '{}',  -- SHA-256 hashes, each removed when used
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists sessions (
  id            uuid primary key default gen_random_uuid(),
  admin_id      uuid not null references admin_user(id) on delete cascade,
  token_hash    bytea not null unique,            -- SHA-256 of the 256-bit cookie token
  mfa_passed    boolean not null default false,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  expires_at    timestamptz not null,             -- absolute: 12h (5 min while waiting for 2FA)
  ip            inet,
  user_agent    text
);
create index if not exists sessions_admin_idx on sessions (admin_id);

create table if not exists login_attempts (
  id          bigint generated always as identity primary key,
  ip          inet not null,
  success     boolean not null,
  created_at  timestamptz not null default now()
);
create index if not exists login_attempts_ip_idx on login_attempts (ip, created_at);
create index if not exists login_attempts_time_idx on login_attempts (created_at);

create table if not exists audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references admin_user(id) on delete set null,
  action      text not null,                      -- e.g. auth.login, auth.logout_all
  entity      text,
  entity_id   text,
  before      jsonb,
  after       jsonb,
  ip          inet,
  created_at  timestamptz not null default now()
);
create index if not exists audit_log_time_idx on audit_log (created_at desc);

create or replace trigger admin_user_updated_at before update on admin_user
  for each row execute function set_updated_at();

alter table admin_user enable row level security;
alter table sessions enable row level security;
alter table login_attempts enable row level security;
alter table audit_log enable row level security;
revoke all on admin_user, sessions, login_attempts, audit_log from anon, authenticated;

-- ===== 0003_media =====

create table if not exists media (
  id          uuid primary key default gen_random_uuid(),
  public_id   text not null unique,
  format      text not null check (format in ('jpg', 'png', 'webp', 'avif')),
  width       integer not null check (width > 0),
  height      integer not null check (height > 0),
  bytes       integer not null check (bytes > 0 and bytes <= 10485760),
  alt         text not null default '',
  focal_x     smallint not null default 50 check (focal_x between 0 and 100),
  focal_y     smallint not null default 50 check (focal_y between 0 and 100),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

-- One row per filled slot. "on delete restrict" means the database itself refuses to drop an image in use.
create table if not exists media_slots (
  slot        text primary key check (slot ~ '^(project:[0-9a-f-]{36}:(hero|shot-1|shot-2)|portrait|gallery:[0-9]{2}|chapter:[0-9]{2})$'),
  media_id    uuid not null references media(id) on delete restrict,
  updated_at  timestamptz not null default now()
);
create index if not exists media_slots_media_idx on media_slots (media_id);

create or replace trigger media_updated_at before update on media
  for each row execute function set_updated_at();
create or replace trigger media_slots_updated_at before update on media_slots
  for each row execute function set_updated_at();

alter table media enable row level security;
alter table media_slots enable row level security;
revoke all on media, media_slots from anon, authenticated;

-- ===== 0004_inbox =====

create table if not exists messages (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 120),
  email         text not null check (char_length(email) between 3 and 254),
  project_type  text not null default '',
  budget        text not null default '',
  body          text not null check (char_length(body) between 1 and 5000),
  status        text not null default 'new' check (status in ('new', 'replied', 'client', 'spam')),
  -- Keyed one-way hash of the sender's IP, only for the rate limit. Never the IP itself.
  sender_hash   text,
  read_at       timestamptz,
  archived_at   timestamptz,
  deleted_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists messages_created_idx on messages (created_at desc);
create index if not exists messages_sender_idx on messages (sender_hash, created_at);

create table if not exists message_replies (
  id          uuid primary key default gen_random_uuid(),
  message_id  uuid not null references messages(id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 10000),
  sent_at     timestamptz not null default now()
);
create index if not exists message_replies_message_idx on message_replies (message_id, sent_at);

-- Admin settings, one JSON value per key (e.g. 'inbox'). Later phases add their own keys.
create table if not exists settings (
  key         text primary key check (key ~ '^[a-z][a-z0-9_.]{0,63}$'),
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create or replace trigger messages_updated_at before update on messages
  for each row execute function set_updated_at();
create or replace trigger settings_updated_at before update on settings
  for each row execute function set_updated_at();

alter table messages enable row level security;
alter table message_replies enable row level security;
alter table settings enable row level security;
revoke all on messages, message_replies, settings from anon, authenticated;

-- ===== 0005_files =====

-- Small owner files served by the site. Only the résumé PDF for now.
create table if not exists files (
  key         text primary key check (key in ('resume')),
  mime        text not null check (mime = 'application/pdf'),
  content     bytea not null,
  bytes       integer not null check (bytes > 0 and bytes <= 4194304),
  updated_at  timestamptz not null default now()
);

create or replace trigger files_updated_at before update on files
  for each row execute function set_updated_at();

alter table files enable row level security;
revoke all on files from anon, authenticated;

-- ===== 0006_seo_images =====

-- Adds share (Open Graph) image slots: one per page, and "og" per project.
alter table media_slots drop constraint if exists media_slots_slot_check;
alter table media_slots add constraint media_slots_slot_check check (
  slot ~ '^(project:[0-9a-f-]{36}:(hero|shot-1|shot-2|og)|portrait|gallery:[0-9]{2}|chapter:[0-9]{2}|og:(home|work|experience|about|contact|resume))$'
);

-- ===== 0007_admin_redesign =====

-- Adds what the redesigned admin shows or needs and was not stored yet.
-- Original file name of an upload; empty for images uploaded before this.
alter table media add column if not exists name text not null default '' check (char_length(name) <= 255);
-- Browser string on sign-in entries only.
alter table audit_log add column if not exists user_agent text;
-- New 2FA secret (encrypted) waiting for its first correct code; the current one keeps working until then.
alter table admin_user add column if not exists totp_pending_enc text;

commit;
