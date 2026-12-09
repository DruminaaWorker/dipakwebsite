begin;

create table messages (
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
create index messages_created_idx on messages (created_at desc);
create index messages_sender_idx on messages (sender_hash, created_at);

create table message_replies (
  id          uuid primary key default gen_random_uuid(),
  message_id  uuid not null references messages(id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 10000),
  sent_at     timestamptz not null default now()
);
create index message_replies_message_idx on message_replies (message_id, sent_at);

-- Admin settings, one JSON value per key (e.g. 'inbox'). Later phases add their own keys.
create table settings (
  key         text primary key check (key ~ '^[a-z][a-z0-9_.]{0,63}$'),
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create trigger messages_updated_at before update on messages
  for each row execute function set_updated_at();
create trigger settings_updated_at before update on settings
  for each row execute function set_updated_at();

alter table messages enable row level security;
alter table message_replies enable row level security;
alter table settings enable row level security;
revoke all on messages, message_replies, settings from anon, authenticated;

commit;
