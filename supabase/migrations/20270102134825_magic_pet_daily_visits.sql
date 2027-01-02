create table public.magic_pet_daily_visits (
  visit_day date not null,
  visitor_key text not null check (visitor_key ~ '^[0-9a-f]{64}$'),
  source text not null check (source in ('direct','referral','findmini','tgfind','tgappmarket','tgappru','tgapp','telegram','social','other')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  is_new boolean not null default false,
  primary key (visit_day, visitor_key, source)
);
alter table public.magic_pet_daily_visits enable row level security;
revoke all on table public.magic_pet_daily_visits from public, anon, authenticated;
grant select, insert, update on table public.magic_pet_daily_visits to service_role;
create index magic_pet_daily_visits_last_seen on public.magic_pet_daily_visits(last_seen_at);
create function public.magic_pet_record_visit(p_visitor_key text, p_source text, p_is_new boolean)
returns void language sql security invoker set search_path = '' as $$
  insert into public.magic_pet_daily_visits (visit_day, visitor_key, source, is_new)
  values ((now() at time zone 'Asia/Yekaterinburg')::date, p_visitor_key, p_source, p_is_new)
  on conflict (visit_day, visitor_key, source) do update
  set last_seen_at = now(), is_new = public.magic_pet_daily_visits.is_new or excluded.is_new;
$$;
revoke all on function public.magic_pet_record_visit(text,text,boolean) from public, anon, authenticated;
grant execute on function public.magic_pet_record_visit(text,text,boolean) to service_role;
comment on table public.magic_pet_daily_visits is 'Server-authenticated daily opens by pseudonymous visitor and allow-listed campaign; no raw start data or names.';
