begin;

create table media (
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
create table media_slots (
  slot        text primary key check (slot ~ '^(project:[0-9a-f-]{36}:(hero|shot-1|shot-2)|portrait|gallery:[0-9]{2}|chapter:[0-9]{2})$'),
  media_id    uuid not null references media(id) on delete restrict,
  updated_at  timestamptz not null default now()
);
create index media_slots_media_idx on media_slots (media_id);

create trigger media_updated_at before update on media
  for each row execute function set_updated_at();
create trigger media_slots_updated_at before update on media_slots
  for each row execute function set_updated_at();

alter table media enable row level security;
alter table media_slots enable row level security;
revoke all on media, media_slots from anon, authenticated;

commit;
