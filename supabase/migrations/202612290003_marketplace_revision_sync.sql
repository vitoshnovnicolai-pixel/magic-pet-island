create or replace function public.market_list_item(p_seller bigint, p_expected_revision bigint, p_instance uuid, p_price_stars integer)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_state jsonb; v_revision bigint; v_item jsonb; v_count integer; v_id uuid;
begin
  if p_price_stars < 1 or p_price_stars > 100000 then raise exception 'invalid price'; end if;
  select state, revision into v_state, v_revision from public.magic_pet_players where telegram_id = p_seller for update;
  if not found then raise exception 'player not found'; end if;
  if v_revision <> p_expected_revision then raise exception 'revision conflict'; end if;
  select count(*), (array_agg(x.value))[1] into v_count, v_item
    from jsonb_array_elements(coalesce(v_state #> '{extras,finds}', '[]'::jsonb)) as x(value)
    where x.value->>'instanceId' = p_instance::text;
  if v_count <> 1 then raise exception 'item unavailable'; end if;
  if v_item->>'itemId' not in ('moon-pearl','cloud-feather','waterfall-shell') then raise exception 'item cannot be listed'; end if;
  update public.magic_pet_players set
    state = jsonb_set(jsonb_set(v_state, '{extras,finds}', coalesce((select jsonb_agg(x.value order by x.ordinality)
      from jsonb_array_elements(v_state #> '{extras,finds}') with ordinality as x(value, ordinality)
      where x.value->>'instanceId' <> p_instance::text), '[]'::jsonb)), '{revision}', to_jsonb(v_revision + 1), true),
    revision = v_revision + 1, updated_at = now() where telegram_id = p_seller;
  insert into public.market_listings(seller_telegram_id, instance_id, item_id, item_instance, price_stars)
    values (p_seller, p_instance, v_item->>'itemId', v_item, p_price_stars) returning id into v_id;
  return jsonb_build_object('id', v_id, 'itemId', v_item->>'itemId', 'priceStars', p_price_stars, 'status', 'listed');
end $$;

create or replace function public.market_cancel_listing(p_seller bigint, p_listing uuid, p_expected_revision bigint)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_listing public.market_listings%rowtype; v_state jsonb; v_revision bigint;
begin
  select * into v_listing from public.market_listings where id = p_listing for update;
  if not found or v_listing.seller_telegram_id <> p_seller then raise exception 'listing unavailable'; end if;
  if v_listing.status <> 'listed' then raise exception 'listing cannot be cancelled'; end if;
  select state, revision into v_state, v_revision from public.magic_pet_players where telegram_id = p_seller for update;
  if not found then raise exception 'player not found'; end if;
  if v_revision <> p_expected_revision then raise exception 'revision conflict'; end if;
  update public.magic_pet_players set
    state = jsonb_set(jsonb_set(v_state, '{extras,finds}', coalesce(v_state #> '{extras,finds}', '[]'::jsonb) || jsonb_build_array(v_listing.item_instance)), '{revision}', to_jsonb(v_revision + 1), true),
    revision = v_revision + 1, updated_at = now() where telegram_id = p_seller;
  update public.market_listings set status = 'cancelled', updated_at = now() where id = p_listing;
  return jsonb_build_object('id', p_listing, 'status', 'cancelled');
end $$;
