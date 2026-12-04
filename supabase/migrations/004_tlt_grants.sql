-- Least-privilege API grants for TimelineTuner tables (RLS policies still restrict every row to its owner).
-- Needed because this Supabase project does not auto-grant new public tables to the API roles. Safe to re-run.
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.tlt_profiles to authenticated;
grant select, insert, update, delete on public.tlt_projects to authenticated;
grant select, insert, update, delete on public.tlt_tasks to authenticated;
grant select, insert, delete on public.tlt_analyses to authenticated;
grant select, insert on public.tlt_usage_events to authenticated;
grant select, insert, update on public.tlt_notifications to authenticated;
grant select on public.tlt_subscriptions to authenticated;
grant select, insert on public.tlt_payment_claims to authenticated;
grant insert on public.tlt_leads to anon, authenticated;
