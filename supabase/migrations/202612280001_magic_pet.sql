-- Use ONLY a separate Supabase project for Magic Pet Island.
create table if not exists public.magic_pet_players (
  telegram_id bigint primary key check (telegram_id > 0),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now(),
  constraint magic_pet_revision_matches check ((state->>'revision')::bigint = revision)
);
alter table public.magic_pet_players enable row level security;
revoke all on table public.magic_pet_players from anon, authenticated;
grant select, insert, update on table public.magic_pet_players to service_role;
-- No public policies: only the verified server accesses player records.
