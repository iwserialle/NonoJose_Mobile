-- Who can see and change what (row-level security).

-- One order each for Sample Café and Other Deli, made by the office.
select tests.act_as('00000000-0000-0000-0000-00000000000a');
create temp table o1 as select * from public.place_order('10000000-0000-0000-0000-000000000001',
  'pickup', current_date + 5, '[{"product_id":"emp-beef","quantity":50}]');
create temp table o2 as select * from public.place_order('10000000-0000-0000-0000-000000000002',
  'pickup', current_date + 5, '[{"product_id":"emp-chicken","quantity":50}]');
grant select on o1, o2 to authenticated;

-- Store staff see only their own store and its orders.
select tests.act_as('00000000-0000-0000-0000-00000000000c');
select tests.expect((select count(*) from public.stores) = 1, 'Ana sees one store');
select tests.expect((select count(*) from public.orders where id = (select id from o2)) = 0,
  'Ana cannot see another store''s order');
select tests.expect((select count(*) from public.orders where id = (select id from o1)) = 1,
  'Ana sees her store''s order');
select tests.expect((select count(*) from public.order_items where order_id = (select id from o2)) = 0,
  'Ana cannot see another store''s items');
select tests.expect((select count(*) from public.profiles) = 1, 'Ana sees only her own profile');
select tests.expect((select count(*) from public.products) = 14, 'catalog is readable');

-- Stores can't write orders, prices or their own status directly.
update public.orders set total_cents = 1 where id = (select id from o1);
update public.products set price_cents = 1 where id = 'emp-beef';
update public.profiles set role = 'admin' where id = auth.uid();
update public.stores set status = 'approved', pay_options = '{pay_later}';
select tests.reset();
select tests.expect((select total_cents from public.orders where id = (select id from o1)) = 10000,
  'store cannot change an order total');
select tests.expect((select price_cents from public.products where id = 'emp-beef') = 200,
  'store cannot change prices');
select tests.expect((select role from public.profiles where email = 'ana@cafe.test') = 'store',
  'store cannot make itself admin');
select tests.expect((select pay_options from public.stores where legal_name = 'Sample Café') = '{card,pay_later}'
  and (select status from public.stores where legal_name = 'New Store') = 'pending',
  'store cannot change store settings');

select tests.act_as('00000000-0000-0000-0000-00000000000c');
select tests.expect_error($$ insert into public.orders (store_id, fulfillment, fulfill_on,
  pickup_location_id, payment_option, empanada_count, subtotal_cents, total_cents)
  values ('10000000-0000-0000-0000-000000000001', 'pickup', current_date, 'parkway-plaza', 'card', 1, 1, 1) $$,
  'permission denied');
select tests.expect_error(format($$ select public.cancel_order(%L) $$, (select id from o2)),
  'Order not found');

-- Reps see their assigned stores and those stores' orders only.
select tests.act_as('00000000-0000-0000-0000-00000000000b');
select tests.expect((select count(*) from public.stores) = 2, 'rep sees two assigned stores');
select tests.expect((select count(*) from public.orders where id = (select id from o1)) = 1,
  'rep sees assigned store''s order');
select tests.expect((select count(*) from public.orders where id = (select id from o2)) = 0,
  'rep cannot see another rep''s store order');
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000001', 'pickup', current_date + 5,
    '[{"product_id":"emp-beef","quantity":60}]')
$$, 'only order for your own store');

-- Signed out: nothing at all.
select tests.reset();
set role anon;
select tests.expect_error($$ select count(*) from public.products $$, 'permission denied');
select tests.expect_error($$ select count(*) from public.orders $$, 'permission denied');
reset role;

-- Admin sees and updates everything.
select tests.act_as('00000000-0000-0000-0000-00000000000a');
select tests.expect((select count(*) from public.stores) = 3, 'admin sees all stores');
update public.orders set payment_status = 'paid', status = 'confirmed' where id = (select id from o1);
select tests.expect((select payment_status from public.orders where id = (select id from o1)) = 'paid',
  'admin marks paid');

-- Once paid, the store can't change the order itself.
select tests.act_as('00000000-0000-0000-0000-00000000000c');
select tests.expect_error(format($$ select public.change_order(%L,
  '[{"product_id":"emp-beef","quantity":60}]', 'pickup', current_date + 5, 'card') $$,
  (select id from o1)), 'already paid');

select tests.reset();
