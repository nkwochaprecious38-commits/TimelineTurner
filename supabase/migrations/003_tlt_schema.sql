-- TimelineTuner schema (all objects prefixed tlt_ so it can share a Supabase project with other apps; creates NO triggers on auth.users). Run once in Supabase Dashboard → SQL Editor (or `supabase db push`).

-- ───────── profiles ─────────
create table if not exists public.tlt_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  company text,
  job_role text,
  created_at timestamptz not null default now()
);
alter table public.tlt_profiles enable row level security;
create policy "tlt_profiles_select_own" on public.tlt_profiles for select using (auth.uid() = id);
create policy "tlt_profiles_insert_own" on public.tlt_profiles for insert with check (auth.uid() = id);
create policy "tlt_profiles_update_own" on public.tlt_profiles for update using (auth.uid() = id);


-- ───────── subscriptions (written only by service role / webhook / admin) ─────────
create table if not exists public.tlt_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter','pro','agency')),
  status text not null default 'active' check (status in ('active','canceled','expired')),
  selar_reference text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);
alter table public.tlt_subscriptions enable row level security;
create policy "tlt_subs_select_own" on public.tlt_subscriptions for select using (auth.uid() = user_id);
-- no insert/update policy for users: only the service role can activate a plan.

-- Users may only *claim* a payment; a trusted process verifies and activates it.
create table if not exists public.tlt_payment_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter','pro','agency')),
  reference text not null,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);
alter table public.tlt_payment_claims enable row level security;
create policy "tlt_claims_select_own" on public.tlt_payment_claims for select using (auth.uid() = user_id);
create policy "tlt_claims_insert_own" on public.tlt_payment_claims for insert with check (auth.uid() = user_id and status = 'pending');

-- ───────── projects & tasks ─────────
create table if not exists public.tlt_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  client text,
  description text,
  start_date date not null default current_date,
  deadline date,
  daily_burn numeric not null default 0,
  status text not null default 'active' check (status in ('active','on_hold','completed')),
  created_at timestamptz not null default now()
);
alter table public.tlt_projects enable row level security;
create policy "tlt_projects_all_own" on public.tlt_projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.tlt_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.tlt_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null,                       -- short id used in predecessor lists, e.g. "A", "T10"
  name text not null,
  owner text,
  duration numeric not null check (duration >= 0),
  optimistic numeric,
  pessimistic numeric,
  min_duration numeric,                     -- fastest possible duration if crashed
  crash_cost_per_day numeric not null default 0,
  predecessors text[] not null default '{}',
  percent_complete numeric not null default 0 check (percent_complete between 0 and 100),
  position int not null default 0,
  unique (project_id, code)
);
alter table public.tlt_tasks enable row level security;
create policy "tlt_tasks_all_own" on public.tlt_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists tlt_tasks_project_idx on public.tlt_tasks(project_id);

-- ───────── analyses ─────────
create table if not exists public.tlt_analyses (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.tlt_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('analyze','forecast','tune')),
  result jsonb not null,
  ai_summary jsonb,
  created_at timestamptz not null default now()
);
alter table public.tlt_analyses enable row level security;
create policy "tlt_analyses_select_own" on public.tlt_analyses for select using (auth.uid() = user_id);
create policy "tlt_analyses_insert_own" on public.tlt_analyses for insert with check (auth.uid() = user_id);
create policy "tlt_analyses_delete_own" on public.tlt_analyses for delete using (auth.uid() = user_id);

-- ───────── usage & notifications ─────────
create table if not exists public.tlt_usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  credits int not null default 1,
  created_at timestamptz not null default now()
);
alter table public.tlt_usage_events enable row level security;
create policy "tlt_usage_select_own" on public.tlt_usage_events for select using (auth.uid() = user_id);
create policy "tlt_usage_insert_own" on public.tlt_usage_events for insert with check (auth.uid() = user_id);

create table if not exists public.tlt_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.tlt_notifications enable row level security;
create policy "tlt_notif_select_own" on public.tlt_notifications for select using (auth.uid() = user_id);
create policy "tlt_notif_update_own" on public.tlt_notifications for update using (auth.uid() = user_id);
create policy "tlt_notif_insert_own" on public.tlt_notifications for insert with check (auth.uid() = user_id);

-- ───────── demo requests / contact (public form, insert-only) ─────────
create table if not exists public.tlt_leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'demo',
  name text not null,
  email text not null,
  company text,
  company_type text,
  message text,
  created_at timestamptz not null default now()
);
alter table public.tlt_leads enable row level security;
create policy "tlt_leads_insert_anyone" on public.tlt_leads for insert with check (true);


-- ───────── storage: private per-user project files ─────────
insert into storage.buckets (id, name, public) values ('tlt-project-files','tlt-project-files', false) on conflict (id) do nothing;
create policy "tlt_files_select_own" on storage.objects for select using (bucket_id = 'tlt-project-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "tlt_files_insert_own" on storage.objects for insert with check (bucket_id = 'tlt-project-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "tlt_files_delete_own" on storage.objects for delete using (bucket_id = 'tlt-project-files' and (storage.foldername(name))[1] = auth.uid()::text);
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
