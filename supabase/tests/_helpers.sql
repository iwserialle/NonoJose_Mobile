-- Test helpers: sign in as someone, and check that something fails.

create schema if not exists tests;
grant usage on schema tests to authenticated, anon;

/** Acts as this login for the following statements (like a signed-in app user). */
create or replace function tests.act_as(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, false);
  execute 'set role authenticated';
end $$;

/** Back to the test runner (superuser), signed out. */
create or replace function tests.reset() returns void language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', '', false);
end $$;

/** Runs `p_sql` and fails the test unless it raises an error containing `p_message`. */
create or replace function tests.expect_error(p_sql text, p_message text) returns void
language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if position(p_message in sqlerrm) = 0 then
      raise exception 'Expected error containing "%", got "%"', p_message, sqlerrm;
    end if;
    return;
  end;
  raise exception 'Expected error containing "%", but it succeeded: %', p_message, p_sql;
end $$;

create or replace function tests.expect(p_ok boolean, p_what text) returns void
language plpgsql as $$
begin
  if p_ok is not true then raise exception 'FAILED: %', p_what; end if;
end $$;

grant execute on all functions in schema tests to authenticated, anon;

/** The next date on `p_weekday` (0 = Sunday) at least `p_min_days` days from today. */
create or replace function tests.next_weekday(p_weekday int, p_min_days int) returns date
language sql stable as $$
  select d::date from generate_series(current_date + p_min_days, current_date + p_min_days + 6, '1 day') d
  where extract(dow from d) = p_weekday limit 1
$$;
grant execute on function tests.next_weekday to authenticated;

-- People and one approved store in East County (Friday route), used by every test file.
insert into auth.users (id, email, raw_app_meta_data, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'office@test', '{"role":"admin"}', '{"full_name":"Office"}'),
  ('00000000-0000-0000-0000-00000000000b', 'rep@test', '{"role":"rep"}', '{"full_name":"Rep"}'),
  ('00000000-0000-0000-0000-00000000000c', 'ana@cafe.test', '{}', '{"full_name":"Ana"}'),
  ('00000000-0000-0000-0000-00000000000d', 'other@deli.test', '{}', '{"full_name":"Other"}'),
  ('00000000-0000-0000-0000-00000000000e', 'rep2@test', '{"role":"rep"}', '{}');

insert into public.stores (id, legal_name, status, rep_id, area_id, pay_options,
  documents_verified_at, agreements_signed_at) values
  ('10000000-0000-0000-0000-000000000001', 'Sample Café', 'approved',
   '00000000-0000-0000-0000-00000000000b', 'east-county', '{card,pay_later}', now(), now()),
  ('10000000-0000-0000-0000-000000000002', 'Other Deli', 'approved',
   '00000000-0000-0000-0000-00000000000e', 'south-bay', '{card}', now(), now()),
  ('10000000-0000-0000-0000-000000000003', 'New Store', 'pending',
   '00000000-0000-0000-0000-00000000000b', 'east-county', '{card}', null, null);

insert into public.store_members (store_id, user_id, member_role) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000c', 'owner'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000d', 'owner'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000d', 'owner');
