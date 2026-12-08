-- The wholesale order rules, enforced by the database.

-- New logins get a profile with the role from their invite.
select tests.expect((select role from public.profiles where email = 'office@test') = 'admin', 'invite role admin');
select tests.expect((select role from public.profiles where email = 'ana@cafe.test') = 'store', 'default role store');
select tests.expect((select min_empanadas from public.settings) = 50, 'minimum is 50');
select tests.expect(
  (select string_agg(name || ':' || route_weekday, ', ' order by route_weekday) from public.delivery_areas)
  = 'Northeast SD:1, Northwest SD:2, South Bay:3, San Diego:4, East County:5',
  'five route days');

-- Deadline is 48 hours before 11 AM Pacific on the day.
select tests.expect(
  public.order_deadline('2026-12-03') = timestamptz '2026-12-01 11:00 America/Los_Angeles',
  'Thursday closes Tuesday 11 AM Pacific');

select tests.act_as('00000000-0000-0000-0000-00000000000c'); -- Ana, Sample Café (East County, Friday)

-- 1. Only an approved, verified store orders (Ana is not a member of New Store either).
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000003', 'pickup', current_date + 5,
    '[{"product_id":"emp-beef","quantity":60}]')
$$, 'only order for your own store');

-- 2. At least 50 empanadas; chimichurri does not count.
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000001', 'pickup', current_date + 5,
    '[{"product_id":"emp-beef","quantity":30},{"product_id":"emp-chicken","quantity":19},
      {"product_id":"sauce-chimichurri-8oz","quantity":5}]')
$$, 'at least 50 empanadas (this one has 49)');

-- Inactive flavor (apple pie is off sale) and unknown products are refused.
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000001', 'pickup', current_date + 5,
    '[{"product_id":"emp-apple-pie","quantity":60}]')
$$, 'Not available or bad quantity: emp-apple-pie');
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000001', 'pickup', current_date + 5,
    '[{"product_id":"emp-beef","quantity":0}]')
$$, 'bad quantity');

-- 4. 48 hours' notice: tomorrow is always too soon.
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000001', 'pickup', current_date + 1,
    '[{"product_id":"emp-beef","quantity":60}]')
$$, 'close 48 hours before 11 AM');

-- 5. Delivery only on the area's route day (East County = Friday).
select tests.expect_error(format($$
  select public.place_order('10000000-0000-0000-0000-000000000001', 'delivery', %L,
    '[{"product_id":"emp-beef","quantity":60}]')
$$, tests.next_weekday(4, 4)), 'only on the store''s route day');

-- A pay option the store doesn't have is refused (Other Deli: card only) — checked as its owner below.

-- 3 + 6. A good pay-on-delivery order: $2 copied per line, confirmed at once.
create temp table placed as
select * from public.place_order('10000000-0000-0000-0000-000000000001', 'delivery',
  tests.next_weekday(5, 4),
  '[{"product_id":"emp-beef","quantity":30},{"product_id":"emp-humita","quantity":24},
    {"product_id":"sauce-chimichurri-8oz","quantity":2}]', 'pay_later');
select tests.expect((select status from placed) = 'confirmed', 'pay on delivery confirms at once');
select tests.expect((select empanada_count from placed) = 54, 'chimichurri not counted');
select tests.expect((select total_cents from placed) = 54 * 200 + 2 * 600, 'total $120.00');
select tests.expect((select area_id from placed) = 'east-county', 'delivery area copied');
select tests.expect((select number from placed) >= 1001, 'order numbers start at 1001');
select tests.expect(
  (select sum(quantity * unit_price_cents) from public.order_items where order_id = (select id from placed))
  = 54 * 200 + 2 * 600, 'line prices copied');

-- Pay at checkout waits for payment.
select tests.expect((select status from public.place_order('10000000-0000-0000-0000-000000000001',
  'pickup', current_date + 5, '[{"product_id":"emp-beef","quantity":50}]', 'card')) = 'placed',
  'card order waits for payment');

-- Later price changes don't rewrite old orders.
select tests.reset();
update public.products set price_cents = 250 where id = 'emp-beef';
select tests.expect(
  (select unit_price_cents from public.order_items
   where order_id = (select id from placed) and product_id = 'emp-beef') = 200,
  'old order keeps $2.00');
update public.products set price_cents = 200 where id = 'emp-beef';

-- 7. Change and cancel until the cutoff.
select tests.act_as('00000000-0000-0000-0000-00000000000c');
select tests.expect((select empanada_count from public.change_order((select id from placed),
  '[{"product_id":"emp-beef","quantity":70}]', 'delivery', (select fulfill_on from placed), 'pay_later'))
  = 70, 'store changes items before the cutoff');
select tests.expect_error(format($$ select public.change_order(%L,
  '[{"product_id":"emp-beef","quantity":10}]', 'delivery', %L, 'pay_later') $$,
  (select id from placed), (select fulfill_on from placed)), 'at least 50');

-- Change order can move the day and switch to pickup and card; every rule applies to the new day.
create temp table moved as select * from public.change_order((select id from placed),
  '[{"product_id":"emp-beef","quantity":60}]', 'pickup', current_date + 6, 'card');
select tests.expect((select fulfill_on from moved) = current_date + 6, 'day moved');
select tests.expect((select fulfillment from moved) = 'pickup'
  and (select area_id from moved) is null
  and (select pickup_location_id from moved) = 'parkway-plaza', 'switched to pickup');
select tests.expect((select status from moved) = 'placed', 'card order waits for payment again');
select tests.expect((select total_cents from moved) = 60 * 200, 'total recomputed');
select tests.expect_error(format($$ select public.change_order(%L,
  '[{"product_id":"emp-beef","quantity":60}]', 'pickup', current_date + 1, 'card') $$,
  (select id from placed)), 'close 48 hours');
select tests.expect_error(format($$ select public.change_order(%L,
  '[{"product_id":"emp-beef","quantity":60}]', 'delivery', %L, 'card') $$,
  (select id from placed), tests.next_weekday(3, 4)), 'only on the store''s route day');
-- Back to the Friday delivery for the cutoff checks below.
select public.change_order((select id from placed),
  '[{"product_id":"emp-beef","quantity":70}]', 'delivery', (select fulfill_on from placed), 'pay_later');

-- Past the cutoff: move the order to tomorrow as the office, then the store can't cancel.
select tests.reset();
update public.orders set fulfill_on = current_date + 1 where id = (select id from placed);
select tests.act_as('00000000-0000-0000-0000-00000000000c');
select tests.expect_error(format($$ select public.cancel_order(%L) $$, (select id from placed)),
  'Changes for this day have closed');
select tests.expect_error(format($$ select public.change_order(%L,
  '[{"product_id":"emp-beef","quantity":80}]', 'pickup', current_date + 5, 'pay_later') $$,
  (select id from placed)), 'Changes for this day have closed');

-- The office can still move it after the cutoff (to a day that passes the other rules).
select tests.act_as('00000000-0000-0000-0000-00000000000a');
select tests.expect((select fulfill_on from public.change_order((select id from placed),
  '[{"product_id":"emp-beef","quantity":80}]', 'pickup', current_date + 2, 'pay_later'))
  = current_date + 2, 'admin moves an order after the cutoff');
select tests.act_as('00000000-0000-0000-0000-00000000000c');

-- Admin can still cancel after the cutoff.
select tests.act_as('00000000-0000-0000-0000-00000000000a');
select tests.expect((select status from public.cancel_order((select id from placed))) = 'canceled',
  'admin cancels after the cutoff');

-- Other Deli only allows card.
select tests.act_as('00000000-0000-0000-0000-00000000000d');
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000002', 'pickup', current_date + 5,
    '[{"product_id":"emp-beef","quantity":60}]', 'pay_later')
$$, 'payment option is not set up');

-- New Store is pending: its own owner still can't order.
select tests.expect_error($$
  select public.place_order('10000000-0000-0000-0000-000000000003', 'pickup', current_date + 5,
    '[{"product_id":"emp-beef","quantity":60}]')
$$, 'not approved for ordering yet');

select tests.reset();
