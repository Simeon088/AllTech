-- Only the server may bind a verified Firebase identity to an AllTech account.
create table public.firebase_accounts (
  account_id uuid primary key references auth.users(id) on delete cascade,
  firebase_uid text unique,
  legacy_email text unique
);
alter table public.firebase_accounts enable row level security;
revoke all on public.firebase_accounts from public, anon, authenticated;
grant select, insert, update on public.firebase_accounts to service_role;

-- Reserve existing identities before the cutover. Unconfirmed legacy accounts
-- must verify ownership separately before they can inherit any existing data.
insert into public.firebase_accounts(account_id, legacy_email)
select id, lower(email) from auth.users
where email_confirmed_at is not null and email is not null;
