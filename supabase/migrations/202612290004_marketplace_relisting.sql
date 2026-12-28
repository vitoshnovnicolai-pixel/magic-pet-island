alter table public.market_listings drop constraint if exists market_listings_instance_id_key;
create unique index if not exists market_listings_one_active_instance_idx
  on public.market_listings (instance_id) where status in ('listed','reserved');
