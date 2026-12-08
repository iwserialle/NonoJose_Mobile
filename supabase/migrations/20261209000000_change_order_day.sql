-- Change order can now also move the day, switch pickup/delivery and switch
-- how to pay, not just the items (the app's Change order screen allows all
-- four). Replaces the two-argument change_order from the foundation; nothing
-- else changes and no data is touched.
--
-- Rules: the order's current day must still be open (store staff; admin may
-- change after the cutoff), and the new choices must pass every order rule
-- (approved store, 50 minimum, 48 hours before the new day, route day for
-- delivery, a payment option the store has).

drop function if exists public.change_order(uuid, jsonb);

create function public.change_order(
  p_order_id uuid,
  p_lines jsonb,
  p_fulfillment public.fulfillment,
  p_day date,
  p_payment public.payment_option
) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_store public.stores;
  v_check record;
  v_admin boolean := private.is_admin();
  v_fee integer := 0;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not (private.is_store_member(v_order.store_id) or v_admin) then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;
  if v_order.status not in ('placed', 'confirmed') then
    raise exception 'This order can no longer be changed.' using errcode = 'P0001';
  end if;
  if v_order.payment_status = 'paid' then
    raise exception 'This order is already paid. Ask the office to change it.' using errcode = 'P0001';
  end if;
  if not v_admin and now() >= public.order_deadline(v_order.fulfill_on) then
    raise exception 'Changes for this day have closed. Call the office to change it.'
      using errcode = 'P0001';
  end if;

  select * into v_store from public.stores where id = v_order.store_id;
  if not (p_payment::text = any (v_store.pay_options)) then
    raise exception 'That payment option is not set up for this store.' using errcode = 'P0001';
  end if;

  -- The new day is checked like a new order (admin skips only the 48-hour rule).
  select * into v_check from private.check_order(
    v_store, p_fulfillment, p_day, p_lines, not v_admin);

  if p_fulfillment = 'delivery' then
    select delivery_fee_cents into v_fee from public.delivery_areas where id = v_store.area_id;
  end if;

  perform private.write_lines(v_order.id, p_lines);
  update public.orders set
    fulfillment = p_fulfillment,
    fulfill_on = p_day,
    area_id = case when p_fulfillment = 'delivery' then v_store.area_id end,
    pickup_location_id = case when p_fulfillment = 'pickup' then 'parkway-plaza' end,
    payment_option = p_payment,
    -- Pay on delivery confirms at once; a card order waits for payment again.
    status = case when p_payment = 'pay_later' then 'confirmed' else 'placed' end::public.order_status,
    empanada_count = v_check.empanadas,
    subtotal_cents = v_check.subtotal,
    delivery_fee_cents = v_fee,
    total_cents = v_check.subtotal + v_fee + tax_cents,
    updated_at = now()
  where id = p_order_id
  returning * into v_order;
  return v_order;
end $$;

revoke execute on function public.change_order(uuid, jsonb, public.fulfillment, date, public.payment_option)
  from public, anon;
grant execute on function public.change_order(uuid, jsonb, public.fulfillment, date, public.payment_option)
  to authenticated;
