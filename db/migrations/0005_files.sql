begin;

-- Small owner files served by the site. Only the résumé PDF for now.
create table files (
  key         text primary key check (key in ('resume')),
  mime        text not null check (mime = 'application/pdf'),
  content     bytea not null,
  bytes       integer not null check (bytes > 0 and bytes <= 4194304),
  updated_at  timestamptz not null default now()
);

create trigger files_updated_at before update on files
  for each row execute function set_updated_at();

alter table files enable row level security;
revoke all on files from anon, authenticated;

commit;
