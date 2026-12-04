-- OPTIONAL cleanup of objects created by the FIRST (unprefixed) migration. Review before running.
-- 1) Policies I added to tables that belong to another app (profiles, notifications):
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "notif_select_own" on public.notifications;
drop policy if exists "notif_update_own" on public.notifications;
drop policy if exists "notif_insert_own" on public.notifications;
-- 2) Orphan unprefixed tables from the first migration: dropped ONLY if empty.
do $$ declare t text; n bigint; begin
  foreach t in array array['analyses','tasks','projects','usage_events','subscriptions','payment_claims','leads'] loop
    if to_regclass('public.'||t) is not null then
      execute format('select count(*) from public.%I', t) into n;
      if n = 0 then execute format('drop table public.%I cascade', t); raise notice 'dropped empty table %', t;
      else raise notice 'kept % (% rows)', t, n; end if;
    end if;
  end loop;
end $$;
