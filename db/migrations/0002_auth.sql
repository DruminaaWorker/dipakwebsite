begin;

create table admin_user (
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

create table sessions (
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
create index sessions_admin_idx on sessions (admin_id);

create table login_attempts (
  id          bigint generated always as identity primary key,
  ip          inet not null,
  success     boolean not null,
  created_at  timestamptz not null default now()
);
create index login_attempts_ip_idx on login_attempts (ip, created_at);
create index login_attempts_time_idx on login_attempts (created_at);

create table audit_log (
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
create index audit_log_time_idx on audit_log (created_at desc);

create trigger admin_user_updated_at before update on admin_user
  for each row execute function set_updated_at();

alter table admin_user enable row level security;
alter table sessions enable row level security;
alter table login_attempts enable row level security;
alter table audit_log enable row level security;
revoke all on admin_user, sessions, login_attempts, audit_log from anon, authenticated;

commit;
