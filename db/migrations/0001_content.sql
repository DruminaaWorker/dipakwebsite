begin;

create function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table projects (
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
create index projects_published_idx on projects (sort_order)
  where status = 'published' and deleted_at is null;

create table content_sections (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique check (key ~ '^[a-z]+\.[a-z_]+$'),
  data        jsonb not null,   -- validated by the matching Zod schema
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger projects_updated_at before update on projects
  for each row execute function set_updated_at();
create trigger content_sections_updated_at before update on content_sections
  for each row execute function set_updated_at();

-- Deny-all through the Supabase Data API: RLS on, no policies, no grants.
alter table projects enable row level security;
alter table content_sections enable row level security;
revoke all on projects, content_sections from anon, authenticated;
revoke execute on function set_updated_at() from anon, authenticated, public;

commit;
