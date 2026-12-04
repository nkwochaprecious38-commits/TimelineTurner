-- TimelineTuner schema. Run once in Supabase Dashboard → SQL Editor (or `supabase db push`).
create extension if not exists pgcrypto;

-- ───────── profiles ─────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  company text,
  job_role text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  insert into public.notifications (user_id, title, body)
  values (new.id, 'Welcome to TimelineTuner', 'Create your first project or load the sample project to see an analysis end to end.');
  return new;
end $$;

-- ───────── subscriptions (written only by service role / webhook / admin) ─────────
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter','pro','agency')),
  status text not null default 'active' check (status in ('active','canceled','expired')),
  selar_reference text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
create policy "subs_select_own" on public.subscriptions for select using (auth.uid() = user_id);
-- no insert/update policy for users: only the service role can activate a plan.

-- Users may only *claim* a payment; a trusted process verifies and activates it.
create table if not exists public.payment_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter','pro','agency')),
  reference text not null,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);
alter table public.payment_claims enable row level security;
create policy "claims_select_own" on public.payment_claims for select using (auth.uid() = user_id);
create policy "claims_insert_own" on public.payment_claims for insert with check (auth.uid() = user_id and status = 'pending');

-- ───────── projects & tasks ─────────
create table if not exists public.projects (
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
alter table public.projects enable row level security;
create policy "projects_all_own" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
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
alter table public.tasks enable row level security;
create policy "tasks_all_own" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists tasks_project_idx on public.tasks(project_id);

-- ───────── analyses ─────────
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('analyze','forecast','tune')),
  result jsonb not null,
  ai_summary jsonb,
  created_at timestamptz not null default now()
);
alter table public.analyses enable row level security;
create policy "analyses_select_own" on public.analyses for select using (auth.uid() = user_id);
create policy "analyses_insert_own" on public.analyses for insert with check (auth.uid() = user_id);
create policy "analyses_delete_own" on public.analyses for delete using (auth.uid() = user_id);

-- ───────── usage & notifications ─────────
create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  credits int not null default 1,
  created_at timestamptz not null default now()
);
alter table public.usage_events enable row level security;
create policy "usage_select_own" on public.usage_events for select using (auth.uid() = user_id);
create policy "usage_insert_own" on public.usage_events for insert with check (auth.uid() = user_id);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.notifications enable row level security;
create policy "notif_select_own" on public.notifications for select using (auth.uid() = user_id);
create policy "notif_update_own" on public.notifications for update using (auth.uid() = user_id);
create policy "notif_insert_own" on public.notifications for insert with check (auth.uid() = user_id);

-- ───────── demo requests / contact (public form, insert-only) ─────────
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'demo',
  name text not null,
  email text not null,
  company text,
  company_type text,
  message text,
  created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
create policy "leads_insert_anyone" on public.leads for insert with check (true);

-- trigger created last because it references notifications
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── storage: private per-user project files ─────────
insert into storage.buckets (id, name, public) values ('project-files','project-files', false) on conflict (id) do nothing;
create policy "files_select_own" on storage.objects for select using (bucket_id = 'project-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "files_insert_own" on storage.objects for insert with check (bucket_id = 'project-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "files_delete_own" on storage.objects for delete using (bucket_id = 'project-files' and (storage.foldername(name))[1] = auth.uid()::text);
