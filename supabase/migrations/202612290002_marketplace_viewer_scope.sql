drop function if exists public.market_browse();
create or replace function public.market_browse(p_viewer bigint)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'itemId', item_id, 'priceStars', price_stars, 'createdAt', created_at, 'isMine', seller_telegram_id = p_viewer) order by created_at desc), '[]'::jsonb)
  from (select id, seller_telegram_id, item_id, price_stars, created_at from public.market_listings where status = 'listed' order by created_at desc limit 100) q
$$;
revoke all on function public.market_browse(bigint) from public, anon, authenticated;
grant execute on function public.market_browse(bigint) to service_role;
