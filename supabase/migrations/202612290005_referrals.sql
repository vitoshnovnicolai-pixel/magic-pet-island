-- Referral codes are private to the verified Edge Function. No direct client access.
create table if not exists public.magic_pet_referral_codes (
  owner_telegram_id bigint primary key references public.magic_pet_players(telegram_id) on delete cascade,
  code text not null unique check (code ~ '^[0-9a-f]{16}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.magic_pet_referrals (
  invited_telegram_id bigint primary key references public.magic_pet_players(telegram_id) on delete cascade,
  inviter_telegram_id bigint not null references public.magic_pet_players(telegram_id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint magic_pet_referrals_not_self check (inviter_telegram_id <> invited_telegram_id)
);

create index if not exists magic_pet_referrals_inviter_created_idx
  on public.magic_pet_referrals (inviter_telegram_id, created_at desc);

alter table public.magic_pet_referral_codes enable row level security;
alter table public.magic_pet_referrals enable row level security;
revoke all on table public.magic_pet_referral_codes from anon, authenticated;
revoke all on table public.magic_pet_referrals from anon, authenticated;
grant select, insert, update, delete on table public.magic_pet_referral_codes to service_role;
grant select, insert, update, delete on table public.magic_pet_referrals to service_role;
