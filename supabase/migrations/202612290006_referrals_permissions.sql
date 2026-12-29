-- Referral data stays server-only with the minimum required privileges.
revoke all on table public.magic_pet_referral_codes from anon, authenticated, service_role;
revoke all on table public.magic_pet_referrals from anon, authenticated, service_role;
grant select, insert on table public.magic_pet_referral_codes to service_role;
grant select, insert on table public.magic_pet_referrals to service_role;
