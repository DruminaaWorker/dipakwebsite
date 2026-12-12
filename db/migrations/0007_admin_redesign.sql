begin;

-- Adds what the redesigned admin shows or needs and was not stored yet.
-- Original file name of an upload; empty for images uploaded before this.
alter table media add column if not exists name text not null default '' check (char_length(name) <= 255);
-- Browser string on sign-in entries only.
alter table audit_log add column if not exists user_agent text;
-- New 2FA secret (encrypted) waiting for its first correct code; the current one keeps working until then.
alter table admin_user add column if not exists totp_pending_enc text;

commit;
